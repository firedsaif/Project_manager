const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .limit(1);
    
  if (error) {
    console.error("Error:", error);
  } else {
    console.log("Columns:", data.length > 0 ? Object.keys(data[0]) : "No tasks found, but table exists.");
    
    // We can also just fetch the schema from information_schema if we have rights, but postgrest doesn't expose it usually.
    // Easiest is to try inserting or querying specific columns.
    const { error: err2 } = await supabase.from('tasks').select('deadline, attachment_url').limit(1);
    console.log("Does deadline/attachment_url exist? Error:", err2 ? err2.message : "Yes they exist or no error.");
  }
}

checkSchema();
