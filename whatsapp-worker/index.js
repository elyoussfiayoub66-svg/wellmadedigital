require('dotenv').config({ path: '../.env.local' });
const express = require('express');
const cors = require('cors');
const { makeWASocket, useMultiFileAuthState, DisconnectReason, getAggregateVotesInPollMessage, fetchLatestWaWebVersion } = require('@whiskeysockets/baileys');
const pino = require('pino');
const QRCode = require('qrcode');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const { initWorkflowEngine, resumeWorkflowFromInteractive, addLog, getExecutionLogs, clearExecutionLogs, triggerWorkflows } = require('./engine');
const app = express();
app.use(cors());
app.use(express.json());

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env.local");
  process.exit(1);
}
const supabase = createClient(supabaseUrl, supabaseKey);

// Store active sockets
const activeSockets = new Map();

async function startWhatsAppClient(accountId) {
  console.log(`Starting WhatsApp client for account: ${accountId}`);
  
  // Point to the persistent disk mounted at /opt/render/project/src/auth_info (or local ./auth_info)
  const authFolder = path.join(__dirname, 'auth_info', accountId);
  const { state, saveCreds } = await useMultiFileAuthState(authFolder);

  let version;
  try {
    const waVer = await fetchLatestWaWebVersion();
    if (waVer?.version) {
      version = waVer.version;
      console.log(`Using WA Web version: ${version.join('.')} (latest: ${waVer.isLatest})`);
    }
  } catch (err) {
    console.warn('Failed to fetch latest WA Web version, using bundled default:', err?.message);
  }

  const sock = makeWASocket({
    ...(version ? { version } : {}),
    auth: state,
    logger: pino({ level: 'silent' }), // Suppress verbose logs
    browser: ['WebGo Builder CRM', 'Chrome', '1.0.0']
  });

  activeSockets.set(accountId, sock);

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log(`Received QR for ${accountId}. Converting to DataURL...`);
      try {
        // Convert QR to Base64 image
        const qrDataUrl = await QRCode.toDataURL(qr);
        console.log(`Successfully converted QR. Updating Supabase...`);
        
        // Save QR to Supabase so frontend can display it
        const { error: updateErr } = await supabase
          .from('whatsapp_accounts')
          .update({ 
            qr_code_url: qrDataUrl,
            worker_status: 'pairing'
          })
          .eq('id', accountId);
          
        if (updateErr) {
          console.error("Supabase QR update failed:", updateErr);
        } else {
          console.log("Supabase QR updated successfully!");
        }
          
      } catch (err) {
        console.error("Failed to generate QR data URL", err);
      }
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const reason = lastDisconnect?.error?.message || 'Unknown';
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
      console.log(`Connection closed for ${accountId} (code: ${statusCode}, reason: ${reason}). Reconnecting: ${shouldReconnect}`);
      addLog(shouldReconnect ? 'warning' : 'error', 'SOCKET', `WhatsApp connection closed for account ${accountId} (code: ${statusCode || 'N/A'}, ${reason}). Auto-reconnecting: ${shouldReconnect}`);
      
      activeSockets.delete(accountId);

      if (shouldReconnect) {
        setTimeout(async () => {
          const { data: stillExists } = await supabase
            .from('whatsapp_accounts')
            .select('id')
            .eq('id', accountId)
            .maybeSingle();
          if (stillExists) {
            startWhatsAppClient(accountId);
          } else {
            console.log(`Account ${accountId} was deleted; skipping reconnect.`);
          }
        }, 5000); // 5 sec delay
      } else {
        console.log(`Logged out of ${accountId}`);
        addLog('error', 'SOCKET', `Logged out of WhatsApp account ${accountId}. Please re-pair.`);
        await supabase
          .from('whatsapp_accounts')
          .update({ worker_status: 'disconnected', qr_code_url: null })
          .eq('id', accountId);
          
        // Cleanup auth folder
        fs.rmSync(authFolder, { recursive: true, force: true });
      }
    }

    if (connection === 'open') {
      console.log(`Connected successfully for ${accountId}!`);
      
      // Try to get phone number
      const phoneId = sock.user?.id?.split(':')[0] || sock.user?.id?.split('@')[0] || 'Unknown';
      addLog('success', 'SOCKET', `WhatsApp connection OPEN and READY for account ${accountId} (+${phoneId})`);
      
      await supabase
        .from('whatsapp_accounts')
        .update({ 
          worker_status: 'connected', 
          qr_code_url: null,
          phone_number: '+' + phoneId
        })
        .eq('id', accountId);
    }
  });

  // Listen for incoming messages (to capture ad leads & trigger/resume workflows)
  sock.ev.on('messages.upsert', async (m) => {
    if (m.type && m.type !== 'notify') return;

    for (const msg of (m.messages || [])) {
      try {
        if (!msg || !msg.message || msg.key.fromMe) continue;

        const senderJid = msg.key.remoteJid;
        if (!senderJid || senderJid.endsWith('@g.us') || senderJid === 'status@broadcast') continue;

        // Baileys v7 may send @lid JIDs; prefer remoteJidAlt / senderPn when available
        const phoneSourceJid = senderJid.endsWith('@lid')
          ? (msg.key.remoteJidAlt || msg.key.senderPn || senderJid)
          : senderJid;
        const phone = phoneSourceJid.split('@')[0].split(':')[0];

        const msgContent =
          msg.message.ephemeralMessage?.message ||
          msg.message.viewOnceMessage?.message ||
          msg.message;
        if (!msgContent) continue;

        let incomingText = '';
        const cleanDigits = phone.replace(/[^0-9]/g, '');
        const last9 = cleanDigits.slice(-9);

        let targetLeadId = null;

        // 1. Handle Poll Vote
        if (msgContent.pollUpdateMessage) {
          console.log(`Received poll vote from ${phone}, parsing...`);
          const pollCreationMessageKey = msgContent.pollUpdateMessage.pollCreationMessageKey;

          addLog('info', 'POLL_REPLY', `Incoming poll response detected from ${phone} (msgId: ${pollCreationMessageKey?.id})`);

          // Find the exact pending interaction by message_id
          const { data: pollMemory } = await supabase
            .from('pending_interactions')
            .select('*')
            .eq('message_id', pollCreationMessageKey.id)
            .single();

          if (pollMemory) {
            targetLeadId = pollMemory.lead_id;

            if (pollMemory.message_json) {
              const originalMessage = {
                key: pollCreationMessageKey,
                message: pollMemory.message_json
              };

              try {
                // Decrypt the vote!
                const votes = getAggregateVotesInPollMessage({
                  message: originalMessage,
                  pollUpdates: [msg]
                });

                const selectedOption = votes.find(v => v.voters.length > 0);
                if (selectedOption) {
                  incomingText = selectedOption.name;
                  console.log(`Poll vote decrypted! User selected: ${incomingText}`);
                  addLog('success', 'POLL_REPLY', `Decrypted poll vote from ${phone}: "${incomingText}"`, { vote: incomingText });
                }
              } catch (decodeErr) {
                console.error("Failed to decrypt poll vote:", decodeErr);
                addLog('error', 'POLL_REPLY', `Failed to decrypt poll vote from ${phone}: ${decodeErr.message}`);
              }
            }
          } else {
            addLog('warning', 'POLL_REPLY', `Poll vote received from ${phone}, but no active pending interaction was found for message ID ${pollCreationMessageKey?.id}`);
          }
        }

        // 2. Extract text from standard message
        if (!incomingText) {
          if (msgContent.conversation) incomingText = msgContent.conversation;
          else if (msgContent.extendedTextMessage?.text) incomingText = msgContent.extendedTextMessage.text;
          else if (msgContent.imageMessage?.caption) incomingText = msgContent.imageMessage.caption;
          else if (msgContent.videoMessage?.caption) incomingText = msgContent.videoMessage.caption;
        }

        if (!incomingText) continue;

        console.log(`Incoming text/vote from ${phone}: ${incomingText}`);

        // 3. Find lead if not already found from poll memory
        if (!targetLeadId && cleanDigits) {
          const phoneFilter = last9.length >= 7
            ? `phone.like.%${cleanDigits}%,phone.like.%${last9}%`
            : `phone.like.%${cleanDigits}%`;

          const { data: leads } = await supabase
            .from('leads')
            .select('*')
            .or(phoneFilter)
            .order('created_at', { ascending: false })
            .limit(1);

          if (leads && leads.length > 0) {
            targetLeadId = leads[0].id;
          }
        }

        // 4. New conversation from unmapped number: check defined lead capture rules
        if (!targetLeadId) {
          const capturedLead = await tryCaptureLeadFromMessage(accountId, cleanDigits || phone, msg.pushName, incomingText);
          if (capturedLead) {
            targetLeadId = capturedLead.id;
            await triggerWorkflows('Incoming WhatsApp Message', {
              lead: capturedLead,
              message: incomingText,
              accountId
            });
          } else {
            addLog('info', 'INCOMING', `Received message from unmapped number ${phone}: "${incomingText}"`);
          }
          continue;
        }

        // Check if this lead has a pending interaction
        const { data: pendingInt } = await supabase
          .from('pending_interactions')
          .select('*')
          .eq('lead_id', targetLeadId)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        if (pendingInt) {
          console.log(`Found pending interaction for lead ${targetLeadId} at node ${pendingInt.node_id}`);
          addLog('info', 'WORKFLOW', `Resuming workflow [${pendingInt.workflow_id}] from node [${pendingInt.node_id}] for lead ${targetLeadId}`);
          // Delete the memory record so they don't get stuck
          await supabase.from('pending_interactions').delete().eq('id', pendingInt.id);

          // Resume the engine
          await resumeWorkflowFromInteractive(pendingInt, incomingText.trim());
        } else {
          addLog('info', 'INCOMING', `Received text message from lead (${phone}): "${incomingText}" (no pending interactive prompt)`);
          const { data: existingLead } = await supabase.from('leads').select('*').eq('id', targetLeadId).single();
          if (existingLead) {
            await triggerWorkflows('Incoming WhatsApp Message', {
              lead: existingLead,
              message: incomingText,
              accountId
            });
          }
        }
      } catch (err) {
        console.error('Error processing incoming message:', err);
        addLog('error', 'INCOMING', `Error processing incoming message: ${err.message}`);
      }
    }
  });
}

function matchesLeadRule(incomingText, rule) {
  const incoming = (incomingText || '').trim().toLowerCase();
  const target = (rule.match_text || '').trim().toLowerCase();
  if (!incoming || !target) return false;

  switch (rule.match_type) {
    case 'starts_with':
      return incoming.startsWith(target);
    case 'contains':
      return incoming.includes(target);
    case 'exact':
    default:
      return incoming === target;
  }
}

async function tryCaptureLeadFromMessage(accountId, cleanDigits, pushName, incomingText) {
  try {
    const { data: rules, error } = await supabase
      .from('whatsapp_lead_rules')
      .select('*')
      .eq('is_active', true)
      .or(`whatsapp_account_id.is.null,whatsapp_account_id.eq.${accountId}`)
      .order('created_at', { ascending: true });

    if (error || !rules || rules.length === 0) return null;

    const matchedRule = rules.find(rule => matchesLeadRule(incomingText, rule));
    if (!matchedRule) return null;

    const formattedPhone = cleanDigits.startsWith('+') ? cleanDigits : `+${cleanDigits}`;
    const leadName = (pushName && pushName.trim()) ? pushName.trim() : 'WhatsApp Lead';

    const { data: newLead, error: insertErr } = await supabase
      .from('leads')
      .insert([{
        full_name: leadName,
        phone: formattedPhone,
        agency_name: matchedRule.name ? `WhatsApp Ad: ${matchedRule.name}` : 'WhatsApp Ad Lead',
        main_problem: incomingText,
        status: matchedRule.lead_status || 'NEW'
      }])
      .select()
      .single();

    if (insertErr || !newLead) {
      addLog('error', 'LEAD_CAPTURE', `Failed to insert captured lead for ${formattedPhone}: ${insertErr?.message || 'Unknown error'}`);
      return null;
    }

    await supabase
      .from('whatsapp_lead_rules')
      .update({
        leads_count: (matchedRule.leads_count || 0) + 1,
        updated_at: new Date().toISOString()
      })
      .eq('id', matchedRule.id);

    addLog(
      'success',
      'LEAD_CAPTURE',
      `New ad lead captured (${formattedPhone} - ${leadName}) matched rule "${matchedRule.name || matchedRule.match_text}"`,
      { leadId: newLead.id, ruleId: matchedRule.id, matchType: matchedRule.match_type }
    );

    return newLead;
  } catch (err) {
    console.error('Error in tryCaptureLeadFromMessage:', err);
    addLog('error', 'LEAD_CAPTURE', `Rule check error: ${err.message}`);
    return null;
  }
}

app.post('/api/whatsapp/start', async (req, res) => {
  const { accountId } = req.body;
  if (!accountId) return res.status(400).json({ error: 'Missing accountId' });

  if (activeSockets.has(accountId)) {
    return res.json({ success: true, message: 'Worker already running for this account' });
  }

  // Start the background process without awaiting its full connection
  startWhatsAppClient(accountId).catch(console.error);

  res.json({ success: true, message: 'Worker initialized and generating QR...' });
});

app.post('/api/whatsapp/stop', async (req, res) => {
  const { accountId } = req.body;
  if (!accountId) return res.status(400).json({ error: 'Missing accountId' });

  const sock = activeSockets.get(accountId);
  if (sock) {
    try {
      await sock.logout();
    } catch (err) {
      console.warn(`Logout warning for ${accountId}:`, err?.message || err);
      try { sock.end(undefined); } catch {}
    }
    activeSockets.delete(accountId);
  }

  const authFolder = path.join(__dirname, 'auth_info', accountId);
  if (fs.existsSync(authFolder)) {
    fs.rmSync(authFolder, { recursive: true, force: true });
  }

  res.json({ success: true });
});

// Health check endpoint for Render
app.get('/', (req, res) => {
  res.status(200).send('OK');
});

// Logs endpoints for Developer Terminal tab
app.get('/api/logs', (req, res) => {
  res.json({ 
    success: true, 
    logs: getExecutionLogs(),
    activeSocketsCount: activeSockets.size
  });
});

app.post('/api/logs/clear', (req, res) => {
  clearExecutionLogs();
  addLog('info', 'SYSTEM', 'Execution logs cleared by user');
  res.json({ success: true });
});

app.post('/api/webhook/lead', async (req, res) => {
  const lead = req.body.lead;
  if (lead) {
    addLog('info', 'WEBHOOK', `Webhook received new lead: ${lead.full_name || 'Anonymous'} (${lead.phone || 'No phone'})`, { leadId: lead.id, leadPhone: lead.phone });
    triggerWorkflows('New Lead Created', { lead });
  }
  res.json({ success: true });
});

// Restore previously connected sessions on boot
async function bootActiveSessions() {
  const { data } = await supabase
    .from('whatsapp_accounts')
    .select('id, token, expires_at, name, worker_status');
    
  if (data) {
    for (const acc of data) {
      if (!acc.token) {
        console.log(`Skipping unconfigured account ${acc.id} (missing token)`);
        continue;
      }
      
      if (acc.expires_at && new Date(acc.expires_at) < new Date()) {
        console.log(`Skipping expired account ${acc.id}`);
        continue;
      }
      
      const authFolder = path.join(__dirname, 'auth_info', acc.id);
      const hasCreds = fs.existsSync(path.join(authFolder, 'creds.json'));
      
      if (acc.worker_status === 'connected' || hasCreds) {
        console.log(`Restoring session for ${acc.name || acc.id}`);
        addLog('info', 'SYSTEM', `Restoring WhatsApp session on boot for "${acc.name || acc.id}"...`);
        startWhatsAppClient(acc.id).catch(console.error);
      }
    }
  }
}

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`WhatsApp Worker running on port ${PORT}`);
  bootActiveSessions();
  initWorkflowEngine(activeSockets);
});


