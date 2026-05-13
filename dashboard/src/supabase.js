import { createClient }
from "@supabase/supabase-js";

const supabaseUrl =
  "https://gdhibpbfqsljkgkaxnxt.supabase.co";

const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdkaGlicGJmcXNsamtna2F4bnh0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODE1MzE2NSwiZXhwIjoyMDkzNzI5MTY1fQ.3WJ7IPgiO5d3AsNTvQQpuc4YzxYj6HA7axAy1YZl1WQ";

export const supabase =
  createClient(
    supabaseUrl,
    supabaseKey,
    {
      realtime: {
        params: {
          eventsPerSecond: 10
        }
      }
    }
  );