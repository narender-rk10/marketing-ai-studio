import React from 'react';
import { Brain, Heart, Lightbulb, CheckCircle2, Sparkles, BookOpen, Zap } from 'lucide-react';

interface Technique {
    name?: string;
    principle?: string;
    application?: string;
    example?: string;
    effectiveness?: string;
    [key: string]: any;
}

interface MarketingPsychologyOutputProps {
    data: {
        title?: string;
        techniques?: Technique[];
        ethical_guidelines?: string;
        sections?: { heading?: string; content?: string }[];
        recommendations?: string[];
        action_items?: string[];
        text_content?: string;
        [key: string]: any;
    };
    compact?: boolean;
}

export const MarketingPsychologyOutput: React.FC<MarketingPsychologyOutputProps> = ({ data, compact = false }) => {
    if (!data) return null;
    const { title, techniques = [], sections = [], recommendations = [], action_items = [] } = data;
    const ethicalGuidelines = data.ethical_guidelines;
    const hasContent = !!(techniques?.length || sections?.length);

    const effectivenessColor = (eff: string) => {
        const lower = (eff || '').toLowerCase();
        if (lower.includes('high') || lower.includes('strong')) return '#10b981';
        if (lower.includes('medium') || lower.includes('moderate')) return '#eab308';
        return '#8b5cf6';
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 12 : 16 }}>
            {/* Header */}
            <div style={{ padding: compact ? 12 : 16, borderRadius: 14, background: 'linear-gradient(135deg, rgba(168,85,247,0.12), rgba(139,92,246,0.05))', border: '1px solid rgba(168,85,247,0.2)', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(168,85,247,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Brain size={20} color="#a855f7" />
                </div>
                <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Marketing Psychology</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>{title || 'Behavioral Analysis'}</div>
                </div>
            </div>

            {/* Techniques */}
            {techniques.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {techniques.map((t, i) => (
                        <div key={i} style={{ border: '1px solid var(--border-default)', borderRadius: 14, background: 'var(--bg-secondary)', overflow: 'hidden' }}>
                            {/* Technique header */}
                            <div style={{ padding: '12px 16px', background: 'rgba(168,85,247,0.05)', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <Heart size={16} color="#ec4899" />
                                    <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-primary)' }}>
                                        {t.name || `Technique ${i + 1}`}
                                    </span>
                                </div>
                                {t.effectiveness && (
                                    <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: `${effectivenessColor(t.effectiveness)}15`, border: `1px solid ${effectivenessColor(t.effectiveness)}30`, color: effectivenessColor(t.effectiveness) }}>
                                        {t.effectiveness}
                                    </span>
                                )}
                            </div>

                            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {/* Principle */}
                                {t.principle && (
                                    <div>
                                        <div style={{ fontSize: 11, fontWeight: 700, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <BookOpen size={12} /> Principle
                                        </div>
                                        <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>{t.principle}</div>
                                    </div>
                                )}

                                {/* Application */}
                                {t.application && (
                                    <div style={{ padding: 12, borderRadius: 10, background: 'rgba(168,85,247,0.04)', border: '1px solid rgba(168,85,247,0.12)' }}>
                                        <div style={{ fontSize: 11, fontWeight: 700, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <Zap size={12} /> How to Apply
                                        </div>
                                        <div style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.55 }}>{t.application}</div>
                                    </div>
                                )}

                                {/* Example */}
                                {t.example && (
                                    <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-primary)', border: '1px solid var(--border-default)' }}>
                                        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <Lightbulb size={12} /> Example
                                        </div>
                                        <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55, fontStyle: 'italic' }}>{t.example}</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Ethical Guidelines */}
            {ethicalGuidelines && (
                <div style={{ padding: 14, borderRadius: 12, background: 'rgba(234,179,8,0.04)', border: '1px solid rgba(234,179,8,0.2)' }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <Sparkles size={14} color="#eab308" /> Ethical Guidelines
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{ethicalGuidelines}</div>
                </div>
            )}

            {/* Sections fallback (only when no technique cards) */}
            {!techniques.length && sections.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                    {sections.map((s, i) => (
                        <div key={i} style={{ padding: 14, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                <Heart size={14} color="#ec4899" /> {s.heading}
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
                                <Lightbulb size={14} color="#eab308" /> Psychological Insights
                            </div>
                            <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {recommendations.map((r, i) => <li key={i}>{r}</li>)}
                            </ul>
                        </div>
                    )}
                    {action_items.length > 0 && (
                        <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                <CheckCircle2 size={14} color="#3b82f6" /> Action Steps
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
