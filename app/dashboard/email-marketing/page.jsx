'use client';

import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import {
  LayoutDashboard, GitBranch, Megaphone, FolderOpen, FileCode2,
  Users, Inbox, BarChart3, Settings
} from 'lucide-react';
import EmailMarketingOverview from '@/components/email-marketing/EmailMarketingOverview';
import WorkflowBuilder from '@/components/email-marketing/WorkflowBuilder';
import CampaignsManager from '@/components/email-marketing/CampaignsManager';
import TemplateLibrary from '@/components/email-marketing/TemplateLibrary';
import EmailEditor from '@/components/email-marketing/EmailEditor';
import AudiencesManager from '@/components/email-marketing/AudiencesManager';
import EmailInbox from '@/components/email-marketing/EmailInbox';
import EmailAnalytics from '@/components/email-marketing/EmailAnalytics';
import EmailSettings from '@/components/email-marketing/EmailSettings';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'workflows', label: 'Workflow Builder', icon: GitBranch },
  { id: 'campaigns', label: 'Campaigns', icon: Megaphone },
  { id: 'templates', label: 'Template Library', icon: FolderOpen },
  { id: 'editor', label: 'Email Editor', icon: FileCode2 },
  { id: 'audiences', label: 'Audiences', icon: Users },
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function EmailMarketingPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [editingTemplate, setEditingTemplate] = useState(null);

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      <div>
        <h1 className="text-2xl font-bold text-brand-text tracking-tight">Email Marketing</h1>
        <p className="text-sm text-brand-text/60 mt-1">
          Autonomous sequences, visual workflows, ZIP templates, and Brevo integration.
        </p>
      </div>

      {/* 9-Section Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-brand-border">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-brand-accent text-white'
                  : 'text-brand-text/70 hover:text-brand-text hover:bg-brand-surface'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Section */}
      <div>
        {activeTab === 'overview' && <EmailMarketingOverview onNavigate={setActiveTab} />}
        {activeTab === 'workflows' && <WorkflowBuilder />}
        {activeTab === 'campaigns' && <CampaignsManager />}
        {activeTab === 'templates' && (
          <TemplateLibrary
            onEditTemplate={(tpl) => {
              setEditingTemplate(tpl);
              setActiveTab('editor');
            }}
          />
        )}
        {activeTab === 'editor' && <EmailEditor initialTemplate={editingTemplate} />}
        {activeTab === 'audiences' && <AudiencesManager />}
        {activeTab === 'inbox' && <EmailInbox />}
        {activeTab === 'analytics' && <EmailAnalytics />}
        {activeTab === 'settings' && <EmailSettings />}
      </div>
    </div>
  );
}
