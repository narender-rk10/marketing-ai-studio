import React from 'react';
import { FileText, LayoutTemplate, Layers, CheckCircle2, Tag, BarChart3, Clock, Share2 } from 'lucide-react';

interface Pillar {
    name?: string;
    description?: string;
    content_types?: string[];
    frequency?: string;
    kpis?: string[];
    [key: string]: any;
}

interface ContentStrategyOutputProps {
    data: {
        title?: string;
        pillars?: Pillar[];
        distribution_channels?: string[];
        sections?: { heading?: string; content?: string }[];
        recommendations?: string[];
        action_items?: string[];
        text_content?: string;
        [key: string]: any;
    };
    compact?: boolean;
}

const PILLAR_COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];

export const ContentStrategyOutput: React.FC<ContentStrategyOutputProps> = ({ data, compact = false }) => {
    if (!data) return null;
    const { title, pillars = [], sections = [], recommendations = [], action_items = [] } = data;
    const channels = data.distribution_channels || [];
    const hasContent = !!(pillars?.length || sections?.length);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 12 : 16 }}>
            {/* Header */}
            <div style={{ padding: compact ? 12 : 16, borderRadius: 14, background: 'linear-gradient(135deg, rgba(59,130,246,0.12), rgba(96,165,250,0.05))', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileText size={20} color="#3b82f6" />
                </div>
                <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Content Strategy</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>{title || 'Pillars & Distribution'}</div>
                </div>
            </div>

            {/* Content Pillars */}
            {pillars.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
                    {pillars.map((pillar, i) => {
                        const color = PILLAR_COLORS[i % PILLAR_COLORS.length];
                        return (
                            <div key={i} style={{ border: '1px solid var(--border-default)', borderRadius: 14, background: 'var(--bg-secondary)', overflow: 'hidden' }}>
                                {/* Pillar header */}
                                <div style={{ padding: '12px 16px', background: `${color}08`, borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <div style={{ width: 28, height: 28, borderRadius: 8, background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <LayoutTemplate size={14} color={color} />
                                    </div>
                                    <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-primary)' }}>
                                        {pillar.name || `Pillar ${i + 1}`}
                                    </span>
                                </div>

                                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    {/* Description */}
                                    {pillar.description && (
                                        <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                                            {pillar.description}
                                        </div>
                                    )}

                                    {/* Content Types */}
                                    {pillar.content_types && pillar.content_types.length > 0 && (
                                        <div>
                                            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <Tag size={11} /> Content Types
                                            </div>
                                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                                {pillar.content_types.map((ct, j) => (
                                                    <span key={j} style={{ fontSize: 11, padding: '4px 10px', borderRadius: 999, background: `${color}10`, border: `1px solid ${color}25`, color, fontWeight: 600 }}>
                                                        {ct}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Frequency */}
                                    {pillar.frequency && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <Clock size={12} color="var(--text-muted)" />
                                            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{pillar.frequency}</span>
                                        </div>
                                    )}

                                    {/* KPIs */}
                                    {pillar.kpis && pillar.kpis.length > 0 && (
                                        <div>
                                            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <BarChart3 size={11} /> KPIs
                                            </div>
                                            <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12.5, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                {pillar.kpis.map((kpi, j) => <li key={j}>{kpi}</li>)}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Distribution Channels */}
            {channels.length > 0 && (
                <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                        <Share2 size={14} color="#3b82f6" /> Distribution Channels
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {channels.map((ch, i) => (
                            <span key={i} style={{ fontSize: 12, padding: '6px 14px', borderRadius: 999, background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', color: '#3b82f6', fontWeight: 600 }}>
                                {ch}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Sections fallback (only when no pillar cards) */}
            {!pillars.length && sections.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                    {sections.map((s, i) => (
                        <div key={i} style={{ padding: 14, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                <LayoutTemplate size={14} color="#3b82f6" /> {s.heading}
                            </div>
                            <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{s.content}</div>
                        </div>
                    ))}
                </div>
            )}

            {/* Recommendations & Action Items */}
            {(recommendations.length > 0 || action_items.length > 0) && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
                    {recommendations.length > 0 && (
                        <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                <Layers size={14} color="#8b5cf6" /> Pillar Strategy
                            </div>
                            <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {recommendations.map((r, i) => <li key={i}>{r}</li>)}
                            </ul>
                        </div>
                    )}
                    {action_items.length > 0 && (
                        <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                <CheckCircle2 size={14} color="#3b82f6" /> Action Items
                            </div>
                            <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {action_items.map((a, i) => <li key={i}>{a}</li>)}
                            </ul>
                        </div>
                    )}
                </div>
            )}

            {/* text_content fallback */}
            {!hasContent && data?.text_content && (
                <div style={{ border: '1px solid var(--border-default, #e0e0e0)', borderRadius: 12, padding: 14, background: 'var(--bg-secondary, #f5f5f5)' }}>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary, #666)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                        {data.text_content}
                    </span>
                </div>
            )}
        </div>
    );
};
