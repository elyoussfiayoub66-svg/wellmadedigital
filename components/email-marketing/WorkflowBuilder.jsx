'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { createClient } from '@/lib/supabase/client';
import {
  Plus, Save, Play, Pause, Copy, Trash2, Zap, Mail, Clock,
  GitBranch, CheckCircle2, Settings2
} from 'lucide-react';
import toast from 'react-hot-toast';

const NODE_PALETTE = [
  {
    category: 'Triggers',
    color: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300',
    items: [
      { type: 'trigger_contact_added', label: 'Contact Added' },
      { type: 'trigger_manual_enroll', label: 'Contact Manually Enrolled' },
      { type: 'trigger_criteria', label: 'Contact Matches Criteria' },
      { type: 'trigger_crm_event', label: 'Supported CRM Event' },
    ],
  },
  {
    category: 'Actions',
    color: 'border-blue-500/50 bg-blue-500/10 text-blue-300',
    items: [
      { type: 'action_send_email', label: 'Send Email' },
      { type: 'action_update_status', label: 'Update Contact Status' },
      { type: 'action_add_tag', label: 'Add Tag' },
      { type: 'action_create_activity', label: 'Create CRM Activity' },
      { type: 'action_notify', label: 'Send Internal Notification' },
    ],
  },
  {
    category: 'Delays',
    color: 'border-amber-500/50 bg-amber-500/10 text-amber-300',
    items: [
      { type: 'delay_minutes', label: 'Wait Minutes' },
      { type: 'delay_hours', label: 'Wait Hours' },
      { type: 'delay_days', label: 'Wait Days' },
      { type: 'delay_window', label: 'Sending Window' },
    ],
  },
  {
    category: 'Conditions',
    color: 'border-purple-500/50 bg-purple-500/10 text-purple-300',
    items: [
      { type: 'cond_niche', label: 'If/Else: Niche' },
      { type: 'cond_location', label: 'If/Else: Location' },
      { type: 'cond_status', label: 'If/Else: Contact Status' },
      { type: 'cond_reply', label: 'If/Else: Reply Received' },
      { type: 'cond_delivered', label: 'If/Else: Email Delivered' },
      { type: 'cond_meeting', label: 'If/Else: Meeting Booked' },
      { type: 'cond_custom', label: 'If/Else: Custom CRM Field' },
    ],
  },
];

const INITIAL_NODES = [
  {
    id: 'node-1',
    position: { x: 250, y: 40 },
    data: { label: 'Trigger: Contact Added', nodeType: 'trigger_contact_added', config: {} },
    style: { background: '#1A1A1F', color: '#F7F5F0', border: '1px solid #10b981', borderRadius: 10, padding: 10, fontSize: 12 },
  },
  {
    id: 'node-2',
    position: { x: 250, y: 150 },
    data: { label: 'Day 1: Initial Email', nodeType: 'action_send_email', config: { subject: 'Quick question for {{business_name}}' } },
    style: { background: '#1A1A1F', color: '#F7F5F0', border: '1px solid #3b82f6', borderRadius: 10, padding: 10, fontSize: 12 },
  },
  {
    id: 'node-3',
    position: { x: 250, y: 260 },
    data: { label: 'Wait 2 Days', nodeType: 'delay_days', config: { value: 2 } },
    style: { background: '#1A1A1F', color: '#F7F5F0', border: '1px solid #f59e0b', borderRadius: 10, padding: 10, fontSize: 12 },
  },
];

const INITIAL_EDGES = [
  { id: 'e1-2', source: 'node-1', target: 'node-2', animated: true },
  { id: 'e2-3', source: 'node-2', target: 'node-3', animated: true },
];

export default function WorkflowBuilder() {
  const [workflows, setWorkflows] = useState([]);
  const [dbNiches, setDbNiches] = useState([]);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState(null);
  const [workflowName, setWorkflowName] = useState('Beauty Outreach Sequence');
  const [workflowStatus, setWorkflowStatus] = useState('draft');
  const [selectedNiches, setSelectedNiches] = useState([]);
  const [nodes, setNodes, onNodesChange] = useNodesState(INITIAL_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState(INITIAL_EDGES);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadWorkflows();
  }, []);

  async function loadWorkflows() {
    const supabase = createClient();
    const [{ data }, { data: nicheRows }] = await Promise.all([
      supabase.from('email_workflows').select('*').order('updated_at', { ascending: false }),
      supabase.from('prospects').select('niche').not('niche', 'is', null),
    ]);
    if (data) setWorkflows(data);
    const uniqueNiches = [...new Set((nicheRows || []).map((r) => r.niche?.trim()).filter(Boolean))].sort();
    setDbNiches(uniqueNiches);
  }

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges]
  );

  function addNode(item, category) {
    const id = `node-${Date.now()}`;
    const borderColor =
      category === 'Triggers' ? '#10b981' :
      category === 'Actions' ? '#3b82f6' :
      category === 'Delays' ? '#f59e0b' : '#a855f7';

    const newNode = {
      id,
      position: { x: 180 + Math.random() * 140, y: 80 + nodes.length * 60 },
      data: { label: item.label, nodeType: item.type, config: {} },
      style: {
        background: '#1A1A1F',
        color: '#F7F5F0',
        border: `1px solid ${borderColor}`,
        borderRadius: 10,
        padding: 10,
        fontSize: 12,
      },
    };
    setNodes((nds) => [...nds, newNode]);
    setSelectedNodeId(id);
  }

  function duplicateSelectedNode() {
    const target = nodes.find((n) => n.id === selectedNodeId);
    if (!target) return;
    const id = `node-${Date.now()}`;
    setNodes((nds) => [
      ...nds,
      {
        ...target,
        id,
        position: { x: target.position.x + 30, y: target.position.y + 40 },
      },
    ]);
  }

  function deleteSelectedNode() {
    if (!selectedNodeId) return;
    setNodes((nds) => nds.filter((n) => n.id !== selectedNodeId));
    setEdges((eds) => eds.filter((e) => e.source !== selectedNodeId && e.target !== selectedNodeId));
    setSelectedNodeId(null);
  }

  function toggleNiche(niche) {
    setSelectedNiches((prev) =>
      prev.includes(niche) ? prev.filter((n) => n !== niche) : [...prev, niche]
    );
  }

  async function saveWorkflow(overrideStatus) {
    if (!workflowName.trim()) return toast.error('Workflow name is required');
    if (selectedNiches.length === 0) return toast.error('Niche targeting is mandatory: select at least one niche');

    setSaving(true);
    try {
      const supabase = createClient();
      const statusToSave = overrideStatus || workflowStatus;
      const payload = {
        name: workflowName.trim(),
        status: statusToSave,
        niches: selectedNiches,
        nodes,
        edges,
        updated_at: new Date().toISOString(),
      };

      if (selectedWorkflowId) {
        const { error } = await supabase.from('email_workflows').update(payload).eq('id', selectedWorkflowId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from('email_workflows').insert(payload).select().single();
        if (error) throw error;
        if (data) setSelectedWorkflowId(data.id);
      }

      setWorkflowStatus(statusToSave);
      toast.success(`Workflow saved (${statusToSave})`);
      loadWorkflows();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function duplicateWorkflow() {
    setSelectedWorkflowId(null);
    setWorkflowName(`${workflowName} (Copy)`);
    setWorkflowStatus('draft');
    toast.success('Duplicated in editor — click Save to store');
  }

  function loadWorkflowIntoEditor(wf) {
    setSelectedWorkflowId(wf.id);
    setWorkflowName(wf.name);
    setWorkflowStatus(wf.status);
    setSelectedNiches(wf.niches || []);
    setNodes(wf.nodes?.length ? wf.nodes : INITIAL_NODES);
    setEdges(wf.edges || []);
    setSelectedNodeId(null);
  }

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="bg-brand-surface border border-brand-border rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedWorkflowId || ''}
            onChange={(e) => {
              const wf = workflows.find((w) => w.id === e.target.value);
              if (wf) loadWorkflowIntoEditor(wf);
            }}
            className="px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text"
          >
            <option value="">New Workflow...</option>
            {workflows.map((wf) => (
              <option key={wf.id} value={wf.id}>{wf.name} ({wf.status})</option>
            ))}
          </select>

          <input
            type="text"
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            placeholder="Workflow name"
            className="px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text font-medium min-w-[220px]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => saveWorkflow()}
            disabled={saving}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-brand-bg border border-brand-border hover:border-brand-accent text-xs font-medium text-brand-text"
          >
            <Save className="w-3.5 h-3.5" /> Save
          </button>
          <button
            onClick={() => saveWorkflow(workflowStatus === 'active' ? 'paused' : 'active')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-brand-accent text-white text-xs font-medium"
          >
            {workflowStatus === 'active' ? <><Pause className="w-3.5 h-3.5" /> Pause</> : <><Play className="w-3.5 h-3.5" /> Activate</>}
          </button>
          <button
            onClick={duplicateWorkflow}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-xs font-medium text-brand-text"
          >
            <Copy className="w-3.5 h-3.5" /> Duplicate
          </button>
        </div>
      </div>

      {/* Mandatory Niche Targeting */}
      <div className="bg-brand-surface border border-brand-border rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-text/70">
            Mandatory Niche Targeting ({selectedNiches.length} selected)
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {dbNiches.length === 0 ? (
            <span className="text-xs text-brand-text/50">No niches found in prospects database.</span>
          ) : (
            dbNiches.map((niche) => (
              <button
                key={niche}
                type="button"
                onClick={() => toggleNiche(niche)}
                className={`px-3 py-1 rounded-lg text-xs border transition-colors ${
                  selectedNiches.includes(niche)
                    ? 'bg-brand-accent text-white border-brand-accent'
                    : 'bg-brand-bg text-brand-text/70 border-brand-border'
                }`}
              >
                {niche}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Builder Workspace */}
      <div className="flex flex-col lg:flex-row gap-4 w-full">
        {/* Node Palette */}
        <div className="w-full lg:w-[240px] shrink-0 bg-brand-surface border border-brand-border rounded-xl p-4 space-y-4 max-h-[620px] overflow-y-auto">
          <h4 className="text-xs font-bold uppercase tracking-wider text-brand-text/70">Add Nodes</h4>
          {NODE_PALETTE.map((group) => (
            <div key={group.category} className="space-y-1.5">
              <p className="text-[11px] font-semibold text-brand-text/50 uppercase">{group.category}</p>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <button
                    key={item.type}
                    onClick={() => addNode(item, group.category)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center justify-between hover:opacity-90 ${group.color}`}
                  >
                    <span>{item.label}</span>
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* ReactFlow Canvas */}
        <div className="flex-1 min-w-0 h-[620px] bg-brand-surface border border-brand-border rounded-xl overflow-hidden">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_, node) => setSelectedNodeId(node.id)}
            fitView
          >
            <Background color="#333" gap={16} />
            <Controls />
            <MiniMap style={{ background: '#111' }} />
          </ReactFlow>
        </div>

        {/* Node Inspector */}
        <div className="w-full lg:w-[260px] shrink-0 bg-brand-surface border border-brand-border rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-text/70 flex items-center gap-1.5">
              <Settings2 className="w-3.5 h-3.5" /> Node Inspector
            </h4>
            {selectedNode && (
              <div className="flex items-center gap-1">
                <button onClick={duplicateSelectedNode} className="p-1.5 rounded bg-brand-bg border border-brand-border text-brand-text/70 hover:text-brand-text" title="Duplicate Node">
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button onClick={deleteSelectedNode} className="p-1.5 rounded bg-brand-bg border border-brand-border text-red-400 hover:bg-red-500/10" title="Delete Node">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {!selectedNode ? (
            <p className="text-xs text-brand-text/50 py-8 text-center">
              Click any node on the canvas to edit its label, delay, or condition.
            </p>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-brand-text/60 mb-1">Node Label</label>
                <input
                  type="text"
                  value={selectedNode.data?.label || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNodes((nds) =>
                      nds.map((n) => (n.id === selectedNode.id ? { ...n, data: { ...n.data, label: val } } : n))
                    );
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-xs text-brand-text"
                />
              </div>
              <div>
                <label className="block text-xs text-brand-text/60 mb-1">Node Type</label>
                <input
                  type="text"
                  readOnly
                  value={selectedNode.data?.nodeType || ''}
                  className="w-full px-3 py-2 rounded-lg bg-brand-bg/50 border border-brand-border text-xs text-brand-text/50"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
