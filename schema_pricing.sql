-- schema_pricing.sql
-- Pricing Calculator Database Schema

-- Features Table
CREATE TABLE IF NOT EXISTS pricing_features (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  pricing_type VARCHAR(50) DEFAULT 'fixed' -- 'fixed' or 'per_page'
);

-- Dependency Groups
CREATE TABLE IF NOT EXISTS pricing_groups (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  discount_percentage DECIMAL(5,2) DEFAULT 10.00
);

-- Feature <-> Group mapping (Many-to-Many)
CREATE TABLE IF NOT EXISTS pricing_feature_groups (
  feature_id VARCHAR(50) REFERENCES pricing_features(id) ON DELETE CASCADE,
  group_id VARCHAR(50) REFERENCES pricing_groups(id) ON DELETE CASCADE,
  PRIMARY KEY (feature_id, group_id)
);

-- Mutually Exclusive Pairs (e.g. Basic vs Advanced Booking)
CREATE TABLE IF NOT EXISTS pricing_exclusive_pairs (
  feature_id_1 VARCHAR(50) REFERENCES pricing_features(id) ON DELETE CASCADE,
  feature_id_2 VARCHAR(50) REFERENCES pricing_features(id) ON DELETE CASCADE,
  PRIMARY KEY (feature_id_1, feature_id_2)
);

-- Saved Quotes
CREATE TABLE IF NOT EXISTS pricing_quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name VARCHAR(255),
  total_price DECIMAL(10, 2),
  discount_total DECIMAL(10, 2),
  configuration JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- SEED DATA --

-- 1. Insert Features
INSERT INTO pricing_features (id, name, category, price, pricing_type) VALUES
('login', 'Login + Signup', 'Core', 500, 'fixed'),
('roles', 'User roles & permissions', 'Core', 400, 'fixed'),
('homepage', 'Homepage', 'Pages', 700, 'fixed'),
('standard', 'Additional standard public page', 'Pages', 550, 'per_page'),
('dashboard', 'Operations / dashboard page', 'Pages', 300, 'per_page'),
('settings', 'Settings page', 'Pages', 200, 'per_page'),
('profile', 'Profile page', 'Pages', 50, 'per_page'),
('customLanding', 'Custom-designed landing page', 'Pages', 1150, 'fixed'),
('blogMgmt', 'Blog / articles management', 'Pages', 1600, 'fixed'),
('destCatalogue', 'Destination catalogue', 'Pages', 1400, 'fixed'),
('destDetail', 'Destination detail pages', 'Pages', 800, 'fixed'),
('advTripSearch', 'Advanced trip search and filters', 'Pages', 1400, 'fixed'),
('tripComparison', 'Trip comparison', 'Pages', 1150, 'fixed'),
('customerReviews', 'Customer reviews and ratings', 'Pages', 1100, 'fixed'),
('testimonialsMgmt', 'Testimonials management', 'Pages', 550, 'fixed'),
('promoBanners', 'Promotional banners management', 'Pages', 550, 'fixed'),
('seoDashboard', 'SEO management dashboard', 'Pages', 1400, 'fixed'),
('customRedesign', 'Custom website redesign', 'Pages', 2500, 'fixed'),
('addLanguage', 'Additional language', 'Pages', 1500, 'fixed'),
('multiLangTrans', 'Multi-language with translation management', 'Pages', 3000, 'fixed'),

('basicBooking', 'Basic booking system', 'Booking', 800, 'fixed'),
('advancedBooking', 'Advanced booking engine', 'Booking', 3750, 'fixed'),
('calendar', 'Advanced availability calendar', 'Booking', 1400, 'fixed'),
('autoConfirm', 'Automatic booking confirmation', 'Booking', 700, 'fixed'),
('departureSeatInv', 'Departure date and seat inventory management', 'Booking', 1600, 'fixed'),
('groupBooking', 'Group booking management', 'Booking', 1500, 'fixed'),
('multiTravellers', 'Multiple travellers per reservation', 'Booking', 950, 'fixed'),
('passengerDocs', 'Passenger information and document collection', 'Booking', 1150, 'fixed'),
('bookingModWorkflow', 'Booking modification workflow', 'Booking', 950, 'fixed'),
('cancellationMgmt', 'Cancellation management', 'Booking', 1150, 'fixed'),
('refundMgmt', 'Refund management', 'Booking', 1150, 'fixed'),
('reservationWaitlist', 'Reservation waitlist', 'Booking', 950, 'fixed'),
('bookingApproval', 'Booking approval workflows', 'Booking', 1100, 'fixed'),
('bookingReminders', 'Booking reminders', 'Booking', 700, 'fixed'),
('bookingVouchers', 'Booking vouchers', 'Booking', 950, 'fixed'),
('qrBookingTickets', 'QR-code booking tickets', 'Booking', 1100, 'fixed'),
('roomAllocation', 'Room allocation / rooming lists', 'Booking', 1400, 'fixed'),
('dynamicPricing', 'Dynamic booking pricing', 'Booking', 2250, 'fixed'),
('promoCodesEngine', 'Promo codes and discount engine', 'Booking', 1150, 'fixed'),
('customBookingRules', 'Custom booking rules', 'Booking', 1400, 'fixed'),

('advTripBuilder', 'Advanced trip builder', 'Trip & Package Management', 2000, 'fixed'),
('itineraryBuilder', 'Day-by-day itinerary builder', 'Trip & Package Management', 1400, 'fixed'),
('hotelMgmt', 'Hotel and accommodation management', 'Trip & Package Management', 1400, 'fixed'),
('flightMgmt', 'Flight and airline management', 'Trip & Package Management', 1400, 'fixed'),
('transportMgmt', 'Transport and vehicle management', 'Trip & Package Management', 1150, 'fixed'),
('activitiesMgmt', 'Activities and excursions management', 'Trip & Package Management', 1150, 'fixed'),
('packageCosting', 'Package costing calculator', 'Trip & Package Management', 1600, 'fixed'),
('profitMarginCalc', 'Profit margin calculator', 'Trip & Package Management', 950, 'fixed'),
('multiDeparturePricing', 'Multiple departure pricing', 'Trip & Package Management', 1150, 'fixed'),
('seasonalPricing', 'Seasonal pricing', 'Trip & Package Management', 1150, 'fixed'),
('packageAvailability', 'Package availability tracking', 'Trip & Package Management', 1150, 'fixed'),
('packageTemplates', 'Package duplication and templates', 'Trip & Package Management', 700, 'fixed'),
('customPackageQuote', 'Custom package quotation builder', 'Trip & Package Management', 1400, 'fixed'),
('packageComparison', 'Package comparison and recommendations', 'Trip & Package Management', 1500, 'fixed'),

('customerPortal', 'Customer portal', 'CRM & Customer Management', 2000, 'fixed'),
('customerTimeline', 'Customer activity timeline', 'CRM & Customer Management', 1100, 'fixed'),
('customerSegmentation', 'Customer segmentation', 'CRM & Customer Management', 1150, 'fixed'),
('customerTags', 'Customer tags and custom fields', 'CRM & Customer Management', 700, 'fixed'),
('leadPipeline', 'Lead management pipeline', 'CRM & Customer Management', 1400, 'fixed'),
('leadScoring', 'Lead scoring', 'CRM & Customer Management', 1500, 'fixed'),
('followUpAutomation', 'Follow-up task automation', 'CRM & Customer Management', 1150, 'fixed'),
('commHistory', 'Customer communication history', 'CRM & Customer Management', 1150, 'fixed'),
('loyaltyProgramme', 'Customer loyalty programme', 'CRM & Customer Management', 1850, 'fixed'),
('referralProgramme', 'Referral programme', 'CRM & Customer Management', 1500, 'fixed'),
('supportTicketing', 'Customer support ticketing', 'CRM & Customer Management', 2000, 'fixed'),
('customerDocStorage', 'Customer document storage', 'CRM & Customer Management', 950, 'fixed'),
('clvReporting', 'Customer lifetime value reporting', 'CRM & Customer Management', 1150, 'fixed'),

('partialPayment', 'Partial payment management', 'Financial Management', 950, 'fixed'),
('installmentSchedules', 'Installment payment schedules', 'Financial Management', 1150, 'fixed'),
('autoPaymentReminders', 'Automatic payment reminders', 'Financial Management', 700, 'fixed'),
('paymentReconciliation', 'Payment reconciliation', 'Financial Management', 1600, 'fixed'),
('multiCurrencies', 'Multiple currencies', 'Financial Management', 1400, 'fixed'),
('exchangeRateMgmt', 'Currency exchange rate management', 'Financial Management', 1150, 'fixed'),
('advFinancialReports', 'Advanced financial reports', 'Financial Management', 1500, 'fixed'),
('plReporting', 'Profit and loss reporting', 'Financial Management', 1400, 'fixed'),
('cashFlowMgmt', 'Cash-flow management', 'Financial Management', 1400, 'fixed'),
('budgetMgmt', 'Budget management', 'Financial Management', 1150, 'fixed'),
('taxConfig', 'Tax configuration', 'Financial Management', 1150, 'fixed'),
('commissionCalc', 'Commission calculations', 'Financial Management', 1150, 'fixed'),
('autoInvoiceGen', 'Automated invoice generation', 'Financial Management', 950, 'fixed'),
('advInvoiceTemplates', 'Advanced invoice templates', 'Financial Management', 700, 'fixed'),
('accountingIntegration', 'Accounting software integration', 'Financial Management', 2750, 'fixed'),

('contractTemplates', 'Contract templates', 'Contracts & Documents', 700, 'fixed'),
('dynamicContracts', 'Dynamic contract generation', 'Contracts & Documents', 1400, 'fixed'),
('eSignatureWorkflow', 'Electronic signature workflow', 'Contracts & Documents', 2250, 'fixed'),
('signatureAuditTrail', 'Signature audit trail', 'Contracts & Documents', 1150, 'fixed'),
('autoContractSending', 'Automatic contract sending', 'Contracts & Documents', 700, 'fixed'),
('docExpiryReminders', 'Document expiry reminders', 'Contracts & Documents', 700, 'fixed'),
('pdfDocGen', 'PDF document generation', 'Contracts & Documents', 950, 'fixed'),
('advDocMgmt', 'Advanced document management', 'Contracts & Documents', 1500, 'fixed'),

('supplierPortal', 'Supplier portal', 'Suppliers & Team', 2000, 'fixed'),
('supplierBookingReq', 'Supplier booking requests', 'Suppliers & Team', 1400, 'fixed'),
('supplierAvailability', 'Supplier availability management', 'Suppliers & Team', 1400, 'fixed'),
('supplierPaymentTrack', 'Supplier payment tracking', 'Suppliers & Team', 950, 'fixed'),
('supplierCommission', 'Supplier commission management', 'Suppliers & Team', 1150, 'fixed'),
('employeeAttendance', 'Employee attendance tracking', 'Suppliers & Team', 1150, 'fixed'),
('employeePerformance', 'Employee performance dashboard', 'Suppliers & Team', 1400, 'fixed'),
('taskAssignment', 'Task assignment and tracking', 'Suppliers & Team', 1150, 'fixed'),
('advTeamPermissions', 'Advanced team permissions', 'Suppliers & Team', 950, 'fixed'),
('branchMgmt', 'Branch management', 'Suppliers & Team', 2250, 'fixed'),
('multiAgencyMgmt', 'Multi-agency management', 'Suppliers & Team', 4500, 'fixed'),
('agentResellerMgmt', 'Agent and reseller management', 'Suppliers & Team', 2250, 'fixed'),

('whatsapp', 'WhatsApp notifications integration', 'Communication & Automation', 1500, 'fixed'),
('whatsappBusinessApi', 'WhatsApp Business API automation', 'Communication & Automation', 3000, 'fixed'),
('emailAutomation', 'Email automation', 'Communication & Automation', 1100, 'fixed'),
('smsNotifications', 'SMS notifications integration', 'Communication & Automation', 1150, 'fixed'),
('autoBookingWorkflows', 'Automated booking workflows', 'Communication & Automation', 1500, 'fixed'),
('autoFollowUpSeq', 'Automated follow-up sequences', 'Communication & Automation', 1500, 'fixed'),
('internalNotifCentre', 'Internal notification centre', 'Communication & Automation', 950, 'fixed'),
('scheduledReports', 'Scheduled reports', 'Communication & Automation', 950, 'fixed'),
('customWorkflowAuto', 'Custom workflow automation', 'Communication & Automation', 2000, 'fixed'),
('externalApiInt', 'External API integration', 'Communication & Automation', 3250, 'fixed'),
('aiCustomerAssistant', 'AI-powered customer assistant', 'Communication & Automation', 3500, 'fixed'),
('aiItineraryRecs', 'AI itinerary recommendations', 'Communication & Automation', 3000, 'fixed'),

('cmiGateway', 'CMI payment gateway', 'Advanced Integrations', 2250, 'fixed'),
('stripeGateway', 'Stripe', 'Advanced Integrations', 1750, 'fixed'),
('paypalGateway', 'PayPal', 'Advanced Integrations', 1500, 'fixed'),
('googleMaps', 'Google Maps', 'Advanced Integrations', 1150, 'fixed'),
('googleCalendar', 'Google Calendar', 'Advanced Integrations', 1150, 'fixed'),
('googleDrive', 'Google Drive', 'Advanced Integrations', 1150, 'fixed'),
('externalFlightApi', 'External flight API', 'Advanced Integrations', 5500, 'fixed'),
('hotelInventoryApi', 'Hotel inventory API', 'Advanced Integrations', 5500, 'fixed'),
('gdsIntegration', 'GDS integration', 'Advanced Integrations', 14000, 'fixed'),
('thirdPartyAccountingApi', 'Third-party accounting API', 'Advanced Integrations', 2750, 'fixed'),
('customExternalApi', 'Custom external API', 'Advanced Integrations', 3250, 'fixed'),

('customDomainSetup', 'Custom domain setup', 'Infrastructure & Support', 300, 'fixed'),
('prodDeployment', 'Production deployment', 'Infrastructure & Support', 750, 'fixed'),
('advServerConfig', 'Advanced server configuration', 'Infrastructure & Support', 1150, 'fixed'),
('autoBackups', 'Automated backups', 'Infrastructure & Support', 750, 'fixed'),
('advAuditLogs', 'Advanced audit logs', 'Infrastructure & Support', 1150, 'fixed'),
('twoFactorAuth', 'Two-factor authentication', 'Infrastructure & Support', 950, 'fixed'),
('advSecurityHardening', 'Advanced security hardening', 'Infrastructure & Support', 1750, 'fixed'),
('dataMigration', 'Data migration', 'Infrastructure & Support', 1750, 'fixed'),
('addTrainingSession', 'Additional training session', 'Infrastructure & Support', 400, 'fixed'),
('monthlyMaintenance', 'Monthly maintenance (MAD/month)', 'Infrastructure & Support', 700, 'fixed'),
('prioritySupport', 'Priority support (MAD/month)', 'Infrastructure & Support', 750, 'fixed'),

('catalog', 'Product / service catalog', 'Commerce', 800, 'fixed'),
('orderMgmt', 'Order management', 'Commerce', 1200, 'fixed'),
('coupon', 'Coupon / discount system', 'Commerce', 400, 'fixed')
ON CONFLICT (id) DO UPDATE SET 
  name = EXCLUDED.name, 
  category = EXCLUDED.category, 
  price = EXCLUDED.price, 
  pricing_type = EXCLUDED.pricing_type;

-- 2. Insert Groups
INSERT INTO pricing_groups (id, name, discount_percentage) VALUES
('booking', 'Booking Group', 10.00),
('commerce', 'Commerce Group', 10.00),
('communication', 'Communication Group', 10.00)
ON CONFLICT (id) DO UPDATE SET 
  name = EXCLUDED.name, 
  discount_percentage = EXCLUDED.discount_percentage;

-- 3. Insert Feature <-> Group Relations
INSERT INTO pricing_feature_groups (feature_id, group_id) VALUES
('basicBooking', 'booking'),
('advancedBooking', 'booking'),
('calendar', 'booking'),
('autoConfirm', 'booking'),
('catalog', 'commerce'),
('orderMgmt', 'commerce'),
('coupon', 'commerce'),
('whatsapp', 'communication'),
('autoConfirm', 'communication')
ON CONFLICT DO NOTHING;

-- 4. Insert Mutually Exclusive Pairs
INSERT INTO pricing_exclusive_pairs (feature_id_1, feature_id_2) VALUES
('basicBooking', 'advancedBooking')
ON CONFLICT DO NOTHING;
