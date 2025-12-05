/*
  # Cane Health Monitoring System

  ## Overview
  Creates the database schema for a cane health monitoring application with user authentication
  and health report tracking capabilities.

  ## New Tables
  
  ### `profiles`
  - `id` (uuid, primary key) - Links to auth.users
  - `email` (text) - User email address
  - `full_name` (text) - User's full name
  - `created_at` (timestamptz) - Account creation timestamp
  
  ### `cane_health_reports`
  - `id` (uuid, primary key) - Unique report identifier
  - `user_id` (uuid, foreign key) - References profiles(id)
  - `brix` (numeric) - BRIX value (sugar content)
  - `pol` (numeric) - POL value (polarization)
  - `purity` (numeric) - Purity percentage
  - `moisture` (numeric) - Moisture percentage
  - `overall_health` (text) - Overall health status assessment
  - `created_at` (timestamptz) - Report creation timestamp
  - `is_current` (boolean) - Flag to mark the most recent report

  ## Security
  
  ### Row Level Security (RLS)
  - Enable RLS on both tables
  - Users can only read their own profile
  - Users can only update their own profile
  - Users can only read their own health reports
  - Health reports can be inserted via authenticated users
  
  ## Notes
  1. The `is_current` flag helps quickly identify the latest report for display
  2. All timestamps use `timestamptz` for timezone awareness
  3. Foreign key constraints ensure data integrity
  4. Indexes on user_id and created_at for efficient queries
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text,
  created_at timestamptz DEFAULT now()
);

-- Create cane health reports table
CREATE TABLE IF NOT EXISTS cane_health_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  brix numeric(5,2) NOT NULL,
  pol numeric(5,2) NOT NULL,
  purity numeric(5,2) NOT NULL,
  moisture numeric(5,2) NOT NULL,
  overall_health text NOT NULL,
  created_at timestamptz DEFAULT now(),
  is_current boolean DEFAULT true
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_cane_health_reports_user_id ON cane_health_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_cane_health_reports_created_at ON cane_health_reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cane_health_reports_current ON cane_health_reports(user_id, is_current) WHERE is_current = true;

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE cane_health_reports ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Cane health reports policies
CREATE POLICY "Users can view own reports"
  ON cane_health_reports FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own reports"
  ON cane_health_reports FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Function to automatically set is_current flag
CREATE OR REPLACE FUNCTION update_current_report()
RETURNS TRIGGER AS $$
BEGIN
  -- Set all previous reports for this user to is_current = false
  UPDATE cane_health_reports
  SET is_current = false
  WHERE user_id = NEW.user_id AND id != NEW.id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to call the function before inserting a new report
DROP TRIGGER IF EXISTS trigger_update_current_report ON cane_health_reports;
CREATE TRIGGER trigger_update_current_report
  AFTER INSERT ON cane_health_reports
  FOR EACH ROW
  EXECUTE FUNCTION update_current_report();