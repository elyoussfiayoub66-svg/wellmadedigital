const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_KEY
);

async function restore() {
  console.log('Querying prospects affected by detached Frame...');
  const { data: affected, error: fetchErr } = await supabase
    .from('prospects')
    .select('id, business_name, ig_handle')
    .ilike('outreach_status', '%detached%');

  if (fetchErr) {
    console.error('Error fetching prospects:', fetchErr);
    return;
  }

  console.log(`Found ${affected.length} affected prospects.`);

  if (affected.length > 0) {
    const ids = affected.map(p => p.id);
    // Batch update in chunks of 100
    const chunkSize = 100;
    for (let i = 0; i < ids.length; i += chunkSize) {
      const chunk = ids.slice(i, i + chunkSize);
      const { error: updateErr } = await supabase
        .from('prospects')
        .update({
          pipeline_status: 'not contacted',
          outreach_status: null
        })
        .in('id', chunk);

      if (updateErr) {
        console.error(`Error updating chunk ${i / chunkSize}:`, updateErr);
      } else {
        console.log(`Restored leads ${i + 1} to ${Math.min(i + chunkSize, ids.length)}`);
      }
    }
  }

  // Restore the paused automation
  const { data: automations, error: autoErr } = await supabase
    .from('dm_automations')
    .select('id, name, status, nextexecution')
    .eq('nextexecution', 'No Leads');

  if (!autoErr && automations) {
    for (const auto of automations) {
      console.log(`Restoring automation: ${auto.name} (${auto.id})`);
      await supabase
        .from('dm_automations')
        .update({
          status: 'active',
          nextexecution: 'Pending'
        })
        .eq('id', auto.id);
    }
  }

  console.log('Database restoration complete!');
}

restore();
