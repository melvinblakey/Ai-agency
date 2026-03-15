-- FieldAgent Database Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- One row per subscriber business
create table businesses (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text unique not null,
  slug text unique,
  name text,
  owner_name text,
  phone text,
  website text,
  services text[],
  service_area text,
  target_customer text default 'residential', -- 'residential' | 'commercial' | 'both'
  tone text default 'friendly',               -- 'professional' | 'friendly' | 'casual'
  primary_color text default '#16a34a',
  logo_url text,
  stripe_customer_id text,
  plan text default 'starter',               -- 'starter' | 'growth' | 'pro'
  created_at timestamptz default now()
);

-- CRM: customers
create table customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses(id) on delete cascade,
  name text not null,
  phone text,
  email text,
  address text,
  notes text,
  source text,   -- 'referral' | 'google' | 'door-hanger' | 'repeat' etc.
  created_at timestamptz default now()
);

-- Jobs
create table jobs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses(id) on delete cascade,
  customer_id uuid references customers(id),
  service_type text,
  status text default 'scheduled',  -- scheduled | in-progress | completed | invoiced
  scheduled_date date,
  notes text,
  photos text[],
  created_at timestamptz default now()
);

-- Quotes
create table quotes (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses(id) on delete cascade,
  customer_id uuid references customers(id),
  job_id uuid references jobs(id),
  line_items jsonb default '[]',
  total decimal(10,2) default 0,
  status text default 'draft',   -- draft | sent | accepted | declined
  sent_at timestamptz,
  created_at timestamptz default now()
);

-- Invoices
create table invoices (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses(id) on delete cascade,
  customer_id uuid references customers(id),
  job_id uuid references jobs(id),
  invoice_number text,
  line_items jsonb default '[]',
  total decimal(10,2) default 0,
  status text default 'unpaid',  -- unpaid | paid | overdue
  due_date date,
  paid_at timestamptz,
  pdf_url text,
  created_at timestamptz default now()
);

-- AI-generated content history
create table generated_content (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses(id) on delete cascade,
  module text,   -- 'review-responder' | 'content-creator' | 'invoice-generator' etc.
  input jsonb,
  output text,
  created_at timestamptz default now()
);

-- Website content (AI-generated, 1:1 with business)
create table website_content (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses(id) on delete cascade unique,
  hero jsonb,
  services jsonb,
  about jsonb,
  why_us jsonb,
  service_area jsonb,
  faq jsonb,
  testimonials jsonb,
  contact jsonb,
  footer jsonb,
  seo jsonb,
  updated_at timestamptz default now()
);

-- Row Level Security: each business only sees their own data
alter table businesses enable row level security;
alter table customers enable row level security;
alter table jobs enable row level security;
alter table quotes enable row level security;
alter table invoices enable row level security;
alter table generated_content enable row level security;
alter table website_content enable row level security;

-- Note: RLS policies should be configured based on your auth setup.
-- With Clerk + service role key in API routes, the service role bypasses RLS.
-- Add user-level policies if you use the anon key client-side.

-- Useful indexes
create index idx_customers_business on customers(business_id);
create index idx_jobs_business on jobs(business_id);
create index idx_jobs_customer on jobs(customer_id);
create index idx_invoices_business on invoices(business_id);
create index idx_invoices_status on invoices(status);
create index idx_generated_content_business on generated_content(business_id);
create index idx_businesses_slug on businesses(slug);
