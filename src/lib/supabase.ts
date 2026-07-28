import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://nujiytlqjhecjwrlfknx.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IjM3MmRmODQzLTYyY2MtNDg1OC04ODhmLWI3YWY0NDAyODFhNCJ9.eyJwcm9qZWN0SWQiOiJudWppeXRscWpoZWNqd3JsZmtueCIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzg1MjIwODc1LCJleHAiOjIxMDA1ODA4NzUsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.LQeg1lwbnUEiByUzkYWkt84YTiWGO48QA50DZxEP90E';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };