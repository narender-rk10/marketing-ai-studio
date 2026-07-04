import React from 'react';
import {
    FlaskConical,
    SplitSquareHorizontal,
    CheckCircle2,
    Sparkles,
    Target,
    Clock,
    Users,
    BarChart3,
    ListChecks,
    Lightbulb,
} from 'lucide-react';

interface ABTestSetupOutputProps {
    data: any;
    compact?: boolean;
}

const Card: React.FC<{ title: string; icon?: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div style={{ border: '1px solid var(--border-default)', borderRadius: 12, padding: 12, background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {icon}
            <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-primary)' }}>{title}</span>
        </div>
        {children}
    </div>
);

const Badge: React.FC<{ label: string; value: any; color: string }> = ({ label, value, color }) => {
    if (!value && value !== 0) return null;
    const display = typeof value === 'number' ? value.toLocaleString() : String(value);
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 999, background: `${color}12`, border: `1px solid ${color}30` }}>
            <span style={{ fontSize: 11, fontWeight: 700, color }}>{label}:</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{display}</span>
        </div>
    );
};

const KeyValue: React.FC<{ label: string; value?: any }> = ({ label, value }) => {
    if (!value && value !== 0) return null;
    const display = typeof value === 'object' ? JSON.stringify(value) : String(value);
    return (
        <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{label}:</span>{' '}
            <span>{display}</span>
        </div>
    );
};

const ListBlock: React.FC<{ title: string; items?: string[] }> = ({ title, items }) => {
    if (!items || items.length === 0) return null;
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>{title}</span>
            <ul style={{ margin: 0, paddingLeft: 16, color: 'var(--text-secondary)', lineHeight: 1.5, fontSize: 12.5 }}>
                {items.map((item, idx) => <li key={idx}>{typeof item === 'object' ? JSON.stringify(item) : String(item)}</li>)}
            </ul>
        </div>
    );
};

export const ABTestSetupOutput: React.FC<ABTestSetupOutputProps> = ({ data, compact = false }) => {
    if (!data) return null;

    const {
        title,
        tests = [],
        sections = [],
        recommendations = [],
        action_items = [],
        text_content,
    } = data;

    // Normalize: tests might come as tests or experiments or test_plans
    const testArray: any[] = Array.isArray(tests) ? tests
        : Array.isArray(data.experiments) ? data.experiments
        : Array.isArray(data.test_plans) ? data.test_plans
        : [];

    const hasContent = !!(testArray.length || data?.program_summary || data?.program_overview);

    // Filter out JSON-blob sections (like referral_program does)
    const cleanSections = Array.isArray(sections) ? sections.filter(
        (s: any) => s && typeof s.content === 'string' && s.content.trim() !== '' &&
            !s.content.trim().startsWith('{') && !s.content.trim().startsWith('[')
    ) : [];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 10 : 14 }}>
            {/* Header */}
            <div style={{
                padding: compact ? 12 : 16, borderRadius: 14,
                background: 'linear-gradient(135deg, rgba(6,182,212,0.12), rgba(8,145,178,0.05))',
                border: '1px solid rgba(6,182,212,0.2)',
                display: 'flex', alignItems: 'center', gap: 12
            }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(6,182,212,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FlaskConical size={20} color="#06b6d4" />
                </div>
                <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#06b6d4', textTransform: 'uppercase', letterSpacing: '0.05em' }}>A/B Test Experiment</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>{title || 'Testing Protocol'}</div>
                </div>
            </div>

            {/* Test Cards */}
            {testArray.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {testArray.map((test: any, i: number) => {
                        if (!test || typeof test !== 'object') return null;
                        const testName = test.test_name || test.name || `Test ${i + 1}`;
                        const hypothesis = test.hypothesis || test.test_hypothesis || '';
                        const control = test.control || test.control_variant || test.variant_a || '';
                        const variant = test.variant || test.test_variant || test.variant_b || '';
                        const metric = test.primary_metric || test.metric || test.kpi || '';
                        const sampleSize = test.sample_size || test.min_sample_size || null;
                        const duration = test.duration_days || test.duration || test.test_duration || null;

                        return (
                            <div key={i} style={{ border: '1px solid var(--border-default)', borderRadius: 14, background: 'var(--bg-secondary)', overflow: 'hidden' }}>
                                {/* Test header */}
                                <div style={{ padding: '12px 16px', background: 'rgba(6,182,212,0.06)', borderBottom: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(6,182,212,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: '#06b6d4' }}>
                                        {i + 1}
                                    </div>
                                    <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-primary)' }}>{testName}</span>
                                </div>

                                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    {/* Hypothesis */}
                                    {hypothesis && (
                                        <div style={{ padding: 12, borderRadius: 10, background: 'rgba(6,182,212,0.04)', border: '1px solid rgba(6,182,212,0.15)' }}>
                                            <div style={{ fontSize: 11, fontWeight: 700, color: '#06b6d4', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <Target size={12} /> Hypothesis
                                            </div>
                                            <div style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.55, fontStyle: 'italic' }}>
                                                {String(hypothesis)}
                                            </div>
                                        </div>
                                    )}

                                    {/* Control vs Variant */}
                                    {(control || variant) && (
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                            {control && (
                                                <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-primary)', border: '1px solid var(--border-default)' }}>
                                                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                        <SplitSquareHorizontal size={12} /> Control (A)
                                                    </div>
                                                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{String(control)}</div>
                                                </div>
                                            )}
                                            {variant && (
                                                <div style={{ padding: 12, borderRadius: 10, background: 'rgba(6,182,212,0.04)', border: '1px solid rgba(6,182,212,0.2)' }}>
                                                    <div style={{ fontSize: 11, fontWeight: 700, color: '#06b6d4', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                        <SplitSquareHorizontal size={12} /> Variant (B)
                                                    </div>
                                                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{String(variant)}</div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Metrics row */}
                                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                        <Badge label="Metric" value={metric} color="#eab308" />
                                        <Badge label="Sample" value={sampleSize ? `${Number(sampleSize).toLocaleString()} users` : null} color="#3b82f6" />
                                        <Badge label="Duration" value={duration ? `${duration} days` : null} color="#10b981" />
                                    </div>

                                    {/* Any extra fields from this test that we haven't rendered */}
                                    {test.secondary_metrics && (
                                        <KeyValue label="Secondary Metrics" value={Array.isArray(test.secondary_metrics) ? test.secondary_metrics.join(', ') : test.secondary_metrics} />
                                    )}
                                    {test.guardrail_metrics && (
                                        <KeyValue label="Guardrail Metrics" value={Array.isArray(test.guardrail_metrics) ? test.guardrail_metrics.join(', ') : test.guardrail_metrics} />
                                    )}
                                    {test.traffic_allocation && (
                                        <KeyValue label="Traffic Split" value={test.traffic_allocation} />
                                    )}
                                    {test.test_type && (
                                        <KeyValue label="Test Type" value={test.test_type} />
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Recommendations & Action Items */}
            {(recommendations.length > 0 || action_items.length > 0) && (
                <Card title="Actions" icon={<ListChecks size={13} color="#06b6d4" />}>
                    <ListBlock title="Recommendations" items={recommendations} />
                    {recommendations.length > 0 && action_items.length > 0 && <div style={{ height: 4 }} />}
                    <ListBlock title="Setup Checklist" items={action_items} />
                </Card>
            )}

            {/* Clean sections fallback (only if no test cards, and only non-JSON content) */}
            {!testArray.length && cleanSections.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
                    {cleanSections.map((s: any, i: number) => (
                        <Card key={i} title={s.heading || `Section ${i + 1}`} icon={<Lightbulb size={13} color="#06b6d4" />}>
                            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{s.content}</div>
                        </Card>
                    ))}
                </div>
            )}

            {/* text_content fallback */}
            {!hasContent && !cleanSections.length && text_content && (
                <div style={{ border: '1px solid var(--border-default, #e0e0e0)', borderRadius: 12, padding: 14, background: 'var(--bg-secondary, #f5f5f5)' }}>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary, #666)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                        {text_content}
                    </span>
                </div>
            )}
        </div>
    );
};
