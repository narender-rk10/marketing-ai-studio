import React from 'react';
import { Shield, Swords, Zap, CheckCircle2, TrendingUp, TrendingDown, DollarSign, Target } from 'lucide-react';

interface Competitor {
    name?: string;
    market_position?: string;
    strengths?: string[];
    weaknesses?: string[];
    pricing?: string;
    our_advantage?: string;
    [key: string]: any;
}

interface CompetitorAlternativesOutputProps {
    data: {
        title?: string;
        competitors?: Competitor[];
        market_gaps?: string[];
        sections?: { heading?: string; content?: string }[];
        recommendations?: string[];
        action_items?: string[];
        text_content?: string;
        [key: string]: any;
    };
    compact?: boolean;
}

export const CompetitorAlternativesOutput: React.FC<CompetitorAlternativesOutputProps> = ({ data, compact = false }) => {
    if (!data) return null;
    const { title, competitors = [], sections = [], recommendations = [], action_items = [] } = data;
    const marketGaps = data.market_gaps || [];
    const hasContent = !!(competitors?.length || sections?.length);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 12 : 16 }}>
            {/* Header */}
            <div style={{ padding: compact ? 12 : 16, borderRadius: 14, background: 'linear-gradient(135deg, rgba(239,68,68,0.12), rgba(248,113,113,0.05))', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(239,68,68,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Shield size={20} color="#ef4444" />
                </div>
                <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#ef4444', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Competitor Analysis</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>{title || 'VS Alternatives'}</div>
                </div>
            </div>

            {/* Competitor Cards */}
            {competitors.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {competitors.map((comp, i) => (
                        <div key={i} style={{ border: '1px solid var(--border-default)', borderRadius: 14, background: 'var(--bg-secondary)', overflow: 'hidden' }}>
                            {/* Competitor header */}
                            <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.04)', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <Swords size={16} color="#ef4444" />
                                    <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-primary)' }}>
                                        {comp.name || `Competitor ${i + 1}`}
                                    </span>
                                </div>
                                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                    {comp.market_position && (
                                        <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 999, background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', color: '#3b82f6' }}>
                                            {comp.market_position}
                                        </span>
                                    )}
                                    {comp.pricing && (
                                        <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 999, background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.2)', color: '#eab308', display: 'flex', alignItems: 'center', gap: 4 }}>
                                            <DollarSign size={10} /> {comp.pricing}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {/* Strengths & Weaknesses side by side */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                    {comp.strengths && comp.strengths.length > 0 && (
                                        <div style={{ padding: 12, borderRadius: 10, background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.15)' }}>
                                            <div style={{ fontSize: 11, fontWeight: 700, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <TrendingUp size={12} /> Strengths
                                            </div>
                                            <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12.5, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 4, lineHeight: 1.5 }}>
                                                {comp.strengths.map((s, j) => <li key={j}>{s}</li>)}
                                            </ul>
                                        </div>
                                    )}
                                    {comp.weaknesses && comp.weaknesses.length > 0 && (
                                        <div style={{ padding: 12, borderRadius: 10, background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.15)' }}>
                                            <div style={{ fontSize: 11, fontWeight: 700, color: '#ef4444', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <TrendingDown size={12} /> Weaknesses
                                            </div>
                                            <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12.5, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 4, lineHeight: 1.5 }}>
                                                {comp.weaknesses.map((w, j) => <li key={j}>{w}</li>)}
                                            </ul>
                                        </div>
                                    )}
                                </div>

                                {/* Our Advantage */}
                                {comp.our_advantage && (
                                    <div style={{ padding: 12, borderRadius: 10, background: 'rgba(59,130,246,0.04)', border: '1px solid rgba(59,130,246,0.15)' }}>
                                        <div style={{ fontSize: 11, fontWeight: 700, color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <Target size={12} /> Our Advantage
                                        </div>
                                        <div style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.55, fontWeight: 600 }}>{comp.our_advantage}</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Market Gaps */}
            {marketGaps.length > 0 && (
                <div style={{ padding: 14, borderRadius: 12, background: 'rgba(168,85,247,0.04)', border: '1px solid rgba(168,85,247,0.2)' }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                        <Zap size={14} color="#a855f7" /> Market Gaps & Opportunities
                    </div>
                    <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 8, lineHeight: 1.55 }}>
                        {marketGaps.map((gap, i) => <li key={i}>{gap}</li>)}
                    </ul>
                </div>
            )}

            {/* Sections fallback (only when no competitor cards) */}
            {!competitors.length && sections.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                    {sections.map((s, i) => (
                        <div key={i} style={{ padding: 14, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                <Swords size={14} color="#ef4444" /> {s.heading}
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
                                <Zap size={14} color="#eab308" /> Competitive Advantages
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
