import React from 'react';
import { Activity, Search, AlertTriangle, CheckCircle2, Zap, BarChart3 } from 'lucide-react';
import { formatStructuredValue } from './render-utils';

interface SEOIssue {
    issue?: string;
    severity?: string;
    fix?: string;
    priority?: string;
    impact?: string;
    effort?: string;
    observation?: string;
    fix_instruction?: string;
    [key: string]: any;
}

interface SEOCategory {
    category?: string;
    score?: number;
    status?: string;
    issues?: SEOIssue[];
    [key: string]: any;
}

interface SEOAuditOutputProps {
    data: {
        title?: string;
        overall_score?: number;
        categories?: SEOCategory[];
        quick_wins?: string[];
        sections?: { heading?: string; content?: string }[];
        recommendations?: string[];
        action_items?: string[];
        text_content?: string;
        raw_response?: string;
        [key: string]: any;
    };
    compact?: boolean;
}

export const SEOAuditOutput: React.FC<SEOAuditOutputProps> = ({ data, compact = false }) => {
    if (!data) return null;
    const { title, sections = [], recommendations = [], action_items = [] } = data;
    const overallScore = data.overall_score;
    const categories = data.categories || [];
    const quickWins = data.quick_wins || [];
    const hasContent = !!(categories?.length || sections?.length || overallScore);

    const scoreColor = (score: number) => {
        if (score >= 80) return '#10b981';
        if (score >= 60) return '#eab308';
        if (score >= 40) return '#f59e0b';
        return '#ef4444';
    };

    const severityColor = (sev: string) => {
        const lower = (sev || '').toLowerCase();
        if (lower.includes('critical') || lower.includes('high')) return '#ef4444';
        if (lower.includes('medium') || lower.includes('moderate')) return '#f59e0b';
        return '#eab308';
    };

    const statusColor = (status: string) => {
        const lower = (status || '').toLowerCase();
        if (lower.includes('good') || lower.includes('pass')) return '#10b981';
        if (lower.includes('warning') || lower.includes('needs')) return '#eab308';
        if (lower.includes('critical') || lower.includes('fail')) return '#ef4444';
        return '#8b5cf6';
    };

    const tryParseJsonString = (value: string): any => {
        const trimmed = value.trim();
        const looksLikeJson = (trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'));
        if (!looksLikeJson) return value;
        try { return JSON.parse(trimmed); } catch { return value; }
    };

    const normalizeValue = (value: any): any => typeof value === 'string' ? tryParseJsonString(value) : value;

    const toDisplayString = (value: any): string => {
        if (typeof value === 'string') return value;
        if (value === null || value === undefined) return '';
        return formatStructuredValue(value);
    };

    const renderSectionContent = (content: any) => {
        const normalized = normalizeValue(content);
        if (Array.isArray(normalized)) {
            const isIssueList = normalized.every((item) => item && typeof item === 'object' && (item.issue || item.fix_instruction || item.priority));
            if (isIssueList) {
                return <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{normalized.map((issue, i) => renderIssueCard(issue, i))}</div>;
            }
            return (
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {normalized.map((item, i) => <li key={i}>{toDisplayString(item)}</li>)}
                </ul>
            );
        }
        if (normalized && typeof normalized === 'object') {
            return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {Object.entries(normalized).map(([k, v]) => (
                        <div key={k} style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                            <b>{k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}:</b> {toDisplayString(normalizeValue(v))}
                        </div>
                    ))}
                </div>
            );
        }
        return <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{toDisplayString(normalized)}</div>;
    };

    const renderIssueCard = (issue: SEOIssue, index: number) => (
        <div key={index} style={{ padding: 12, borderRadius: 10, background: 'var(--bg-primary)', border: '1px solid var(--border-default)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)' }}>{issue.issue || `Issue ${index + 1}`}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {(issue.severity || issue.priority) && (
                    <span style={{ fontSize: 11, color: severityColor(issue.severity || issue.priority || ''), border: `1px solid ${severityColor(issue.severity || issue.priority || '')}40`, borderRadius: 999, padding: '2px 8px', fontWeight: 600 }}>
                        {issue.severity || issue.priority}
                    </span>
                )}
                {issue.impact && (
                    <span style={{ fontSize: 11, color: '#f59e0b', border: '1px solid rgba(245,158,11,0.35)', borderRadius: 999, padding: '2px 8px' }}>
                        Impact: {issue.impact}
                    </span>
                )}
                {issue.effort && (
                    <span style={{ fontSize: 11, color: '#22c55e', border: '1px solid rgba(34,197,94,0.35)', borderRadius: 999, padding: '2px 8px' }}>
                        Effort: {issue.effort}
                    </span>
                )}
            </div>
            {(issue.observation || issue.fix || issue.fix_instruction) && (
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {issue.observation && <div><b>Observation:</b> {issue.observation}</div>}
                    {(issue.fix || issue.fix_instruction) && <div style={{ marginTop: 4 }}><b>Fix:</b> {issue.fix || issue.fix_instruction}</div>}
                </div>
            )}
        </div>
    );

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 12 : 16 }}>
            {/* Header */}
            <div style={{ padding: compact ? 12 : 16, borderRadius: 14, background: 'linear-gradient(135deg, rgba(234,179,8,0.12), rgba(202,138,4,0.05))', border: '1px solid rgba(234,179,8,0.2)', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(234,179,8,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Activity size={20} color="#eab308" />
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#eab308', textTransform: 'uppercase', letterSpacing: '0.05em' }}>SEO Health Audit</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>{title || 'Diagnostic Report'}</div>
                </div>
                {/* Overall Score Badge */}
                {overallScore != null && (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                        <div style={{
                            width: 56, height: 56, borderRadius: '50%',
                            background: `conic-gradient(${scoreColor(overallScore)} ${overallScore * 3.6}deg, rgba(255,255,255,0.08) 0deg)`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <span style={{ fontSize: 18, fontWeight: 900, color: scoreColor(overallScore) }}>{overallScore}</span>
                            </div>
                        </div>
                        <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)' }}>/ 100</span>
                    </div>
                )}
            </div>

            {/* Category Scores */}
            {categories.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
                    {categories.map((cat, i) => (
                        <div key={i} style={{ border: '1px solid var(--border-default)', borderRadius: 14, background: 'var(--bg-secondary)', overflow: 'hidden' }}>
                            {/* Category header */}
                            <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <BarChart3 size={14} color="#eab308" />
                                    <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)' }}>
                                        {cat.category || `Category ${i + 1}`}
                                    </span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    {cat.status && (
                                        <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 999, background: `${statusColor(cat.status)}12`, border: `1px solid ${statusColor(cat.status)}30`, color: statusColor(cat.status) }}>
                                            {cat.status}
                                        </span>
                                    )}
                                    {cat.score != null && (
                                        <span style={{ fontSize: 14, fontWeight: 900, color: scoreColor(cat.score) }}>
                                            {cat.score}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Category issues */}
                            {cat.issues && cat.issues.length > 0 && (
                                <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {cat.issues.map((issue, j) => renderIssueCard(issue, j))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Quick Wins */}
            {quickWins.length > 0 && (
                <div style={{ padding: 14, borderRadius: 12, background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.2)' }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                        <Zap size={14} color="#10b981" /> Quick Wins
                    </div>
                    <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 8, lineHeight: 1.55 }}>
                        {quickWins.map((w, i) => <li key={i}>{w}</li>)}
                    </ul>
                </div>
            )}

            {/* Sections (only when no category cards) */}
            {!categories.length && sections.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                    {sections.map((s, i) => (
                        <div key={i} style={{ padding: 14, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                <Search size={14} color="#eab308" /> {s.heading}
                            </div>
                            {renderSectionContent(s.content)}
                        </div>
                    ))}
                </div>
            )}

            {/* Recommendations & Action Items */}
            {(recommendations.length > 0 || action_items.length > 0) && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
                    {recommendations.length > 0 && (
                        <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid rgba(239,68,68,0.3)' }}>
                            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                <AlertTriangle size={14} color="#ef4444" /> Critical Issues
                            </div>
                            <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {recommendations.map((r, i) => <li key={i}>{toDisplayString(normalizeValue(r))}</li>)}
                            </ul>
                        </div>
                    )}
                    {action_items.length > 0 && (
                        <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid rgba(16,185,129,0.3)' }}>
                            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                <CheckCircle2 size={14} color="#10b981" /> Fix Plan
                            </div>
                            <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {action_items.map((r, i) => <li key={i}>{toDisplayString(normalizeValue(r))}</li>)}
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
