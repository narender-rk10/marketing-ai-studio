import React from 'react';
import { Code, FileText, CheckCircle2, Sparkles, Copy, Tag } from 'lucide-react';

interface SchemaItem {
    schema_type?: string;
    json_ld?: string | object;
    implementation_notes?: string;
    [key: string]: any;
}

interface Props {
    data: {
        title?: string;
        schemas?: SchemaItem[];
        schema_json?: any;
        schema?: any;
        sections?: { heading?: string; content?: string }[];
        recommendations?: string[];
        action_items?: string[];
        text_content?: string;
        [key: string]: any;
    };
}

export const SchemaMarkupOutput: React.FC<Props> = ({ data }) => {
    if (!data) return null;
    const { title, sections = [], recommendations = [], action_items = [] } = data;
    const schemas = data.schemas || [];
    const combinedSchemaJson = data.schema_json || data.schema || null;
    const hasContent = !!(schemas?.length || combinedSchemaJson || sections?.length);

    const formatJson = (value: any): string => {
        if (typeof value === 'string') {
            try { return JSON.stringify(JSON.parse(value), null, 2); } catch { return value; }
        }
        return JSON.stringify(value, null, 2);
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text).catch(() => {});
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Header */}
            <div style={{ padding: 14, borderRadius: 14, border: '1px solid rgba(124,92,255,0.25)', background: 'linear-gradient(135deg, rgba(124,92,255,0.14), rgba(34,197,94,0.10))', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(124,92,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Code size={20} color="#7c5cff" />
                </div>
                <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#7c5cff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Schema Markup</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>{title || 'Structured Data'}</div>
                </div>
            </div>

            {/* Individual Schema Cards */}
            {schemas.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {schemas.map((schema, i) => (
                        <div key={i} style={{ border: '1px solid var(--border-default)', borderRadius: 14, background: 'var(--bg-secondary)', overflow: 'hidden' }}>
                            {/* Schema type header */}
                            <div style={{ padding: '10px 16px', background: 'rgba(124,92,255,0.05)', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <Tag size={14} color="#7c5cff" />
                                    <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)' }}>
                                        {schema.schema_type || `Schema ${i + 1}`}
                                    </span>
                                </div>
                                {schema.json_ld && (
                                    <button
                                        onClick={() => copyToClipboard(formatJson(schema.json_ld))}
                                        style={{ background: 'rgba(124,92,255,0.1)', border: '1px solid rgba(124,92,255,0.2)', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: '#7c5cff' }}
                                    >
                                        <Copy size={11} /> Copy
                                    </button>
                                )}
                            </div>

                            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                                {/* JSON-LD code block */}
                                {schema.json_ld && (
                                    <pre style={{ margin: 0, padding: 12, borderRadius: 10, background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-secondary)', fontSize: 11.5, lineHeight: 1.6, overflowX: 'auto', maxHeight: 300 }}>
{formatJson(schema.json_ld)}
                                    </pre>
                                )}

                                {/* Implementation notes */}
                                {schema.implementation_notes && (
                                    <div style={{ padding: 10, borderRadius: 8, background: 'rgba(34,197,94,0.04)', border: '1px solid rgba(34,197,94,0.15)' }}>
                                        <div style={{ fontSize: 11, fontWeight: 700, color: '#22c55e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Implementation Notes</div>
                                        <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{schema.implementation_notes}</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Combined schema JSON (fallback if no individual schemas) */}
            {!schemas.length && combinedSchemaJson && (
                <div style={{ position: 'relative' }}>
                    <button
                        onClick={() => copyToClipboard(formatJson(combinedSchemaJson))}
                        style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(124,92,255,0.15)', border: '1px solid rgba(124,92,255,0.3)', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: '#7c5cff', zIndex: 1 }}
                    >
                        <Copy size={11} /> Copy
                    </button>
                    <pre style={{ margin: 0, padding: 12, borderRadius: 10, background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-secondary)', fontSize: 12, lineHeight: 1.6, overflowX: 'auto' }}>
{formatJson(combinedSchemaJson)}
                    </pre>
                </div>
            )}

            {/* Sections (only when no schema cards) */}
            {!schemas.length && !combinedSchemaJson && sections.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
                    {sections.map((s, i) => (
                        <div key={i} style={{ border: '1px solid var(--border-default)', borderRadius: 10, padding: 12, background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <FileText size={13} color="var(--accent-1)" />
                                <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)' }}>{s.heading || `Section ${i + 1}`}</span>
                            </div>
                            {s.content && <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{s.content}</div>}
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
                                <Sparkles size={14} color="#3b82f6" /> Recommendations
                            </div>
                            <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {recommendations.map((r, i) => <li key={i}>{r}</li>)}
                            </ul>
                        </div>
                    )}
                    {action_items.length > 0 && (
                        <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                <CheckCircle2 size={14} color="#10b981" /> Action Items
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
