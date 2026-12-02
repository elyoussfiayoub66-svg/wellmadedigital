require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const pino = require('pino');
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());
const fs = require('fs');

const logger = pino();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  logger.error('Missing Supabase credentials in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Map of account_id -> { browser, page }
const igClients = new Map();

// Helper to get random integer between min and max
const getRandomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Parse message template variables
const parseMessage = (template, prospect) => {
  if (!template) return '';
  return template
    .replace(/{first_name}/g, prospect.first_name || prospect.owner_name || 'there')
    .replace(/{business_name}/g, prospect.business_name || 'your business')
    .replace(/{city}/g, prospect.city || 'your city');
};

// Check if browser and main page are active, connected, and not detached
async function isClientHealthy(client) {
  try {
    if (!client || !client.browser || !client.page) return false;
    if (client.browser.connected === false) return false;
    if (client.page.isClosed && client.page.isClosed()) return false;
    if (client.page.mainFrame && client.page.mainFrame().isDetached && client.page.mainFrame().isDetached()) return false;
    await client.page.evaluate(() => true);
    return true;
  } catch (e) {
    return false;
  }
}

async function initIgClient(accountId, username, password, sessionId) {
  try {
    logger.info(`Launching visual browser for ${username}...`);
    const browser = await puppeteer.launch({ 
      headless: false,
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      defaultViewport: null,
      ignoreDefaultArgs: ['--enable-automation'],
      args: [
        '--disable-notifications',
        '--disable-blink-features=AutomationControlled',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--no-first-run',
        '--no-default-browser-check'
      ]
    });

    // Reuse existing first page if Chrome launched with one, or create new
    const pages = await browser.pages();
    const page = pages.length > 0 ? pages[0] : await browser.newPage();

    // Auto cleanup on close/disconnect
    browser.on('disconnected', () => {
      logger.warn(`Browser for account ${username} disconnected.`);
      igClients.delete(accountId);
    });
    page.on('close', () => {
      logger.warn(`Page for account ${username} closed.`);
      igClients.delete(accountId);
    });

    const cookieFile = `cookies_${username}.json`;
    let cookiesLoaded = false;
    
    if (sessionId) {
       logger.info(`Session ID provided for ${username}, attempting to use it...`);
       await page.setCookie({
         name: 'sessionid',
         value: sessionId,
         domain: '.instagram.com',
         path: '/',
         secure: true,
         httpOnly: true
       });
       cookiesLoaded = true;
    } else if (fs.existsSync(cookieFile)) {
       const cookies = JSON.parse(fs.readFileSync(cookieFile, 'utf8'));
       await page.setCookie(...cookies);
       logger.info(`Loaded cookies for ${username}`);
       cookiesLoaded = true;
    }
    
    if (cookiesLoaded) {
       await page.goto('https://www.instagram.com/', { waitUntil: 'domcontentloaded', timeout: 60000 });
       
       const isLoggedIn = await page.evaluate(() => {
          return !document.querySelector('input[name="password"]');
       });
       
       if (isLoggedIn) {
          logger.info(`Successfully logged in via cookies/session_id for ${username}`);
          igClients.set(accountId, { browser, page });
          const cookies = await page.cookies();
          fs.writeFileSync(cookieFile, JSON.stringify(cookies, null, 2));
          return;
       } else {
          logger.info(`Cookies expired or invalid, proceeding to login...`);
       }
    }
    
    if (!password) {
       throw new Error("No valid Session ID and no password provided. Cannot log in.");
    }

    // Clear any corrupted or expired cookies before a fresh credentials login
    const currentCookies = await page.cookies();
    if (currentCookies.length > 0) {
      await page.deleteCookie(...currentCookies);
    }
    if (fs.existsSync(cookieFile)) {
       fs.unlinkSync(cookieFile);
    }

    await page.goto('https://www.instagram.com/accounts/login/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    
    await page.waitForSelector('input', { timeout: 60000 });

    try {
      const cookieBtns = await page.$$('button');
      for (let btn of cookieBtns) {
        const text = await page.evaluate(el => el.textContent, btn);
        if (text && text.toLowerCase().includes('allow')) {
          await btn.click();
          break;
        }
      }
    } catch(e) {}

    const inputs = await page.$$('input');
    let userTyped = false;
    let passTyped = false;
    for (let input of inputs) {
      const type = await page.evaluate(el => el.type, input);
      const name = await page.evaluate(el => el.name, input);
      
      if (!userTyped && (type === 'text' || name === 'username' || name === 'email')) {
        await input.type(username, { delay: 100 });
        userTyped = true;
      } else if (!passTyped && (type === 'password' || name === 'password' || name === 'pass')) {
        await input.type(password, { delay: 100 });
        passTyped = true;
      }
    }
    
    if (!userTyped || !passTyped) {
       throw new Error("Could not find username or password inputs on the login page!");
    }
    
    const loginBtns = await page.$$('button[type="submit"]');
    if (loginBtns.length > 0) {
       await loginBtns[0].click();
    } else {
       await page.keyboard.press('Enter');
    }
    
    logger.info("Waiting 60 seconds for login to complete (please solve any CAPTCHA/2FA on the opened browser window)...");
    await new Promise(r => setTimeout(r, 60000));
    await page.screenshot({path: 'login-result.png'});
    
    const isLoggedInAfterWait = await page.evaluate(() => {
        return !document.querySelector('input[name="password"]');
    });

    if (!isLoggedInAfterWait) {
      throw new Error("Failed to log in. Check credentials, 2FA, or Instagram blocked the IP.");
    }
    
    const cookies = await page.cookies();
    fs.writeFileSync(cookieFile, JSON.stringify(cookies, null, 2));
    
    logger.info(`Successfully logged into ${username} via Puppeteer Browser`);
    igClients.set(accountId, { browser, page });
  } catch (err) {
    logger.error(`Failed to login ${username}: ${err.message}`);
    throw err;
  }
}

async function loadIgAccounts() {
  const { data: accounts, error } = await supabase.from('ig_accounts').select('*').eq('status', 'active');
  if (error) {
    logger.error('Failed to fetch IG accounts:', error);
    return;
  }
  
  for (const acc of accounts) {
    const existingClient = igClients.get(acc.id);
    if (existingClient) {
      const healthy = await isClientHealthy(existingClient);
      if (!healthy) {
        logger.warn(`Browser/Page for ${acc.handle} is detached, closed or unhealthy. Cleaning up for re-launch...`);
        try { await existingClient.browser.close(); } catch (_) {}
        igClients.delete(acc.id);
      }
    }

    if (!igClients.has(acc.id)) {
      try {
        const username = acc.handle.replace('@', '').trim();
        await initIgClient(acc.id, username, acc.password_hash, acc.session_id);
      } catch (err) {
        logger.error(`Failed to initialize account ${acc.handle}: ${err.message}`);
        await supabase.from('ig_accounts').update({ status: 'error' }).eq('id', acc.id);
      }
    }
  }
}

let isProcessing = false;
async function processAutomations() {
  if (isProcessing) return;
  isProcessing = true;
  try {
    await loadIgAccounts();
    logger.info('Checking for active automations...');
    
    const { data: automations, error } = await supabase
      .from('dm_automations')
      .select('*')
      .eq('status', 'active');
      
    if (error) throw error;
    if (!automations || automations.length === 0) return;
    
    const now = new Date();

    for (const auto of automations) {
      if (auto.nextexecution !== 'Pending') {
        const nextExecTime = new Date(auto.nextexecution);
        if (now < nextExecTime) continue; 
      }
      
      if (auto.sent >= auto.scheduled) {
        logger.info(`Automation ${auto.name} completed its scheduled run.`);
        await supabase.from('dm_automations').update({ status: 'archived', nextexecution: 'Completed' }).eq('id', auto.id);
        continue;
      }

      logger.info(`Executing automation: ${auto.name} (Sent: ${auto.sent}/${auto.scheduled})`);
      
      const { data: prospects } = await supabase
        .from('prospects')
        .select('*')
        .eq('pipeline_status', auto.pipeline_status_filter || 'not contacted')
        .limit(1);
        
      const prospect = prospects && prospects.length > 0 ? prospects[0] : null;

      if (!prospect) {
        logger.info(`No more prospects found for ${auto.name}. Pausing automation.`);
        await supabase.from('dm_automations').update({ status: 'paused', nextexecution: 'No Leads' }).eq('id', auto.id);
        continue;
      }

      // SEND DM VIA PUPPETEER
      const activeIgKeys = Array.from(igClients.keys());
      if (activeIgKeys.length === 0) {
        logger.warn('No active IG browsers open! Cannot send DM.');
        continue;
      }
      
      const accountId = activeIgKeys[0];
      const client = igClients.get(accountId);
      
      const isHealthy = await isClientHealthy(client);
      if (!isHealthy) {
        logger.warn('Active IG client is unhealthy or detached. Pruning for restart...');
        try { await client.browser.close(); } catch (_) {}
        igClients.delete(accountId);
        continue;
      }

      const page = client.page;
      const prospectHandle = (prospect.ig_handle || prospect.instagram || '').replace('@', '').trim();
      
      if (!prospectHandle) {
        await supabase.from('prospects').update({ pipeline_status: 'wrong contact' }).eq('id', prospect.id);
        continue;
      }

      try {
        logger.info(`Opening inbox to message @${prospectHandle}...`);
        await page.goto('https://www.instagram.com/direct/inbox/', { waitUntil: 'domcontentloaded', timeout: 45000 });
        
        // Wait and dismiss "Turn on Notifications" modal if it appears
        await new Promise(r => setTimeout(r, 2500));
        await page.evaluate(() => {
           const btns = Array.from(document.querySelectorAll('button'));
           const notNow = btns.find(b => {
             const t = b.textContent.trim().toLowerCase();
             return t === 'not now' || t === 'plus tard' || t === 'pas maintenant';
           });
           if (notNow) notNow.click();
        }).catch(() => {});
        
        await new Promise(r => setTimeout(r, 1000));

        // Click "New Message" pencil icon or blue "Send message" button
        await page.evaluate(() => {
           const btns = Array.from(document.querySelectorAll('div[role="button"], button'));
           const sendMsg = btns.find(b => {
             const t = b.textContent.trim().toLowerCase();
             return t === 'send message' || t === 'envoyer un message';
           });
           if (sendMsg) {
             sendMsg.click();
             return;
           }
           const svg = document.querySelector('svg[aria-label="New message"], svg[aria-label="Nouveau message"]');
           if (svg) {
             const parentBtn = svg.closest('div[role="button"]') || svg.closest('button');
             if (parentBtn) parentBtn.click();
           }
        });

        // Wait for search box in modal
        const searchInputSelector = 'input[placeholder*="Search" i], input[placeholder*="Rechercher" i], input[name="queryBox"]';
        await page.waitForSelector(searchInputSelector, { timeout: 15000 });
        await page.type(searchInputSelector, prospectHandle, { delay: 100 });
        
        // Wait for search results to render
        await new Promise(r => setTimeout(r, 3500));
        
        // Click the first matching result's checkbox or row
        const selected = await page.evaluate((handle) => {
           const h = handle.toLowerCase();
           const options = Array.from(document.querySelectorAll('div[role="option"], div[role="button"], div[role="row"]'));
           const targetOption = options.find(o => o.textContent.toLowerCase().includes(h));
           if (targetOption) {
             const checkbox = targetOption.querySelector('input[type="checkbox"], div[role="checkbox"]');
             if (checkbox) {
               checkbox.click();
             } else {
               targetOption.click();
             }
             return true;
           }
           // Fallback to first available checkbox
           const firstCheckbox = document.querySelector('input[type="checkbox"], div[role="checkbox"]');
           if (firstCheckbox) {
             firstCheckbox.click();
             return true;
           }
           return false;
        }, prospectHandle);

        if (!selected) {
           await page.screenshot({ path: 'error-no-user.png' });
           throw new Error(`Could not find user @${prospectHandle} in search results.`);
        }
        
        await new Promise(r => setTimeout(r, 1000));
        
        // Click Chat button
        await page.evaluate(() => {
           const btns = Array.from(document.querySelectorAll('div[role="button"], button'));
           const chatBtn = btns.find(b => {
             const t = b.textContent.trim().toLowerCase();
             return t === 'chat' || t === 'discuter' || t === 'next' || t === 'suivant';
           });
           if (chatBtn) chatBtn.click();
        });

        // Wait for the DM textarea
        const chatSelector = 'div[contenteditable="true"][role="textbox"], textarea[placeholder*="Message" i]';
        try {
          await page.waitForSelector(chatSelector, { timeout: 15000 });
        } catch (err) {
          await page.screenshot({ path: 'error-chatbox.png' });
          throw new Error("Chat input not found. See error-chatbox.png");
        }
        
        const finalMessage = parseMessage(auto.message_template, prospect);
        await page.type(chatSelector, finalMessage, { delay: 50 });
        
        await new Promise(r => setTimeout(r, 1000));
        
        // Click Send button
        const clickedSendBtn = await page.evaluate(() => {
          const btns = Array.from(document.querySelectorAll('div[role="button"], button'));
          const send = btns.find(b => {
             const t = b.textContent.trim().toLowerCase();
             return t === 'send' || t === 'envoyer' || t === 'enviar';
          });
          if (send) {
             send.click();
             return true;
          }
          return false;
        });

        if (!clickedSendBtn) {
          await page.keyboard.press('Enter');
        }
        
        await new Promise(r => setTimeout(r, 2000));
        
        logger.info(`-> Successfully sent REAL DM to @${prospectHandle} via Puppeteer!`);
        
      } catch (sendErr) {
        logger.error(`Failed to send DM to @${prospectHandle}: ${sendErr.message}`);
        const errMsg = sendErr.message || '';
        const isInfrastructureError = 
          errMsg.includes('detached') || 
          errMsg.includes('Session closed') || 
          errMsg.includes('Target closed') || 
          errMsg.includes('Protocol error') || 
          errMsg.includes('Execution context was destroyed') ||
          errMsg.includes('Navigation failed') ||
          errMsg.includes('net::ERR');

        if (isInfrastructureError) {
          logger.error(`Browser frame/connection failure detected. Resetting client without penalizing prospect.`);
          try { await client.browser.close(); } catch (_) {}
          igClients.delete(accountId);
          // Break automation loop so browser will cleanly relaunch on next tick
          break;
        } else {
          // Failure specific to prospect (user not found, DM disabled, etc.)
          await supabase.from('prospects').update({ 
            pipeline_status: 'error',
            outreach_status: errMsg.substring(0, 255)
          }).eq('id', prospect.id);
          continue; 
        }
      }

      // Calculate next delay
      const newSentCount = auto.sent + 1;
      let delayMinutes = 0;
      
      if (newSentCount % 4 === 0) {
         delayMinutes = getRandomInt(auto.delay_after_batch_min || 15, auto.delay_after_batch_max || 30);
         logger.info(`Batch of 4 reached. Next DM will wait ${delayMinutes} minutes.`);
      } else {
         delayMinutes = getRandomInt(auto.delay_between_dms_min || 2, auto.delay_between_dms_max || 5);
         logger.info(`Next DM will wait ${delayMinutes} minutes.`);
      }

      const nextExecTimestamp = new Date(now.getTime() + delayMinutes * 60000);

      await supabase.from('dm_automations').update({
        sent: newSentCount,
        nextexecution: nextExecTimestamp.toISOString()
      }).eq('id', auto.id);
      
      await supabase.from('prospects').update({ 
        pipeline_status: 'contacted',
        outreach_status: 'dm sent'
      }).eq('id', prospect.id);
    }
  } catch (err) {
    logger.error(`Engine Error: ${err.message}`);
  } finally {
    isProcessing = false;
  }
}

// Start engine loop
setInterval(processAutomations, 15000); // 15 seconds
logger.info('IG Puppeteer Worker started');
