import { useEffect, useMemo, useState } from 'react';
import { fetchMyRecords, fetchMyTeam } from '../lib/api';
import RecordsTable from '../components/RecordsTable';
import StaffRecordTabs from '../components/StaffRecordTabs';
import StatStrip from '../components/StatStrip';
import StatusBadge from '../components/StatusBadge';
import { useI18n } from '../i18n/LanguageProvider';

function orderRecords(items) {
  return [...items].sort((a, b) => {
    const requiredRank = (item) => (item.status === 'assigned' ? 0 : 1);
    const byRequired = requiredRank(a) - requiredRank(b);
    if (byRequired) return byRequired;
    if (a.status === 'assigned') {
      return String(a.courseTitle || '').localeCompare(String(b.courseTitle || ''), undefined, {
        sensitivity: 'base',
      });
    }
    const aDate = a.completedAt || a.expiresAt || a.createdAt || '';
    const bDate = b.completedAt || b.expiresAt || b.createdAt || '';
    return String(bDate).localeCompare(String(aDate));
  });
}

function RecordsBody({ employeeUid }) {
  const { t, formatDate, formatStatus } = useI18n();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError('');
        const response = await fetchMyRecords(employeeUid);
        if (!response.ok) throw new Error(response.error || 'Failed to load records.');
        if (!cancelled) setData(response);
      } catch (err) {
        if (!cancelled) {
          setData(null);
          setError(err.message || 'Failed to load records.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [employeeUid]);

  const completions = useMemo(() => orderRecords(data?.completions || []), [data]);
  const renewals = useMemo(
    () => completions.filter((item) => item.assessmentUrl),
    [completions],
  );
  const conductRenewals = useMemo(
    () => completions.filter((item) => item.conductAssessmentUrl),
    [completions],
  );
  const trainerLedRenewals = useMemo(
    () => completions.filter(
      (item) => item.trainerLed && !item.assessmentUrl && !item.conductAssessmentUrl,
    ),
    [completions],
  );
  const summary = data?.summary || {};

  if (loading) return <p className="text-sm text-cl-muted">{t('myRecords.loading')}</p>;
  if (error) return <p className="text-sm text-rose-300">{error}</p>;
  if (!data) return null;

  return (
    <>
      <StatStrip
        items={[
          [t('stats.total'), summary.total ?? 0],
          [t('stats.valid'), summary.valid ?? 0],
          [t('stats.required'), summary.assigned ?? 0],
          [t('stats.expiring30d'), summary.expiringSoon ?? 0],
          [t('stats.expired'), summary.expired ?? 0],
        ]}
      />

      {conductRenewals.length > 0 && (
        <section className="cl-card space-y-3 p-4">
          <div>
            <h3 className="text-sm font-semibold text-cl-fg">{t('myRecords.conductTitle')}</h3>
            <p className="mt-1 text-sm text-cl-muted">{t('myRecords.conductBody')}</p>
          </div>
          <ul className="space-y-2">
            {conductRenewals.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-cl-border bg-black/20 px-3 py-3"
              >
                <div>
                  <div className="font-medium text-cl-fg">{item.courseTitle}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-cl-muted">
                    <StatusBadge status={item.status}>{formatStatus(item.status)}</StatusBadge>
                    {item.expiresAt ? <span>{t('myRecords.dueOn', { date: formatDate(item.expiresAt) })}</span> : null}
                    {item.assessmentQuizTitle ? <span>{t('myRecords.assessment', { title: item.assessmentQuizTitle })}</span> : null}
                  </div>
                </div>
                <a href={item.conductAssessmentUrl} className="cl-btn-primary">{t('action.conductAssessment')}</a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {trainerLedRenewals.length > 0 && (
        <section className="cl-card space-y-3 p-4">
          <div>
            <h3 className="text-sm font-semibold text-cl-fg">{t('myRecords.trainerLedTitle')}</h3>
            <p className="mt-1 text-sm text-cl-muted">{t('myRecords.trainerLedBody')}</p>
          </div>
          <ul className="space-y-2">
            {trainerLedRenewals.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-cl-border bg-black/20 px-3 py-3"
              >
                <div>
                  <div className="font-medium text-cl-fg">{item.courseTitle}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-cl-muted">
                    <StatusBadge status={item.status}>{formatStatus(item.status)}</StatusBadge>
                    {item.expiresAt ? <span>{t('myRecords.dueOn', { date: formatDate(item.expiresAt) })}</span> : null}
                    {item.assessmentQuizTitle ? <span>{t('myRecords.assessment', { title: item.assessmentQuizTitle })}</span> : null}
                  </div>
                </div>
                <span className="text-xs text-cl-muted">{t('myRecords.askTrainer')}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {renewals.length > 0 && (
        <section className="cl-card space-y-3 p-4">
          <div>
            <h3 className="text-sm font-semibold text-cl-fg">{t('myRecords.renewTitle')}</h3>
            <p className="mt-1 text-sm text-cl-muted">{t('myRecords.renewBody')}</p>
          </div>
          <ul className="space-y-2">
            {renewals.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-cl-border bg-black/20 px-3 py-3"
              >
                <div>
                  <div className="font-medium text-cl-fg">{item.courseTitle}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-cl-muted">
                    <StatusBadge status={item.status}>{formatStatus(item.status)}</StatusBadge>
                    {item.expiresAt ? <span>{t('myRecords.dueOn', { date: formatDate(item.expiresAt) })}</span> : null}
                    {item.assessmentQuizTitle ? <span>{t('myRecords.assessment', { title: item.assessmentQuizTitle })}</span> : null}
                  </div>
                </div>
                <a href={item.assessmentUrl} className="cl-btn-primary">{t('action.takeAssessment')}</a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <RecordsTable completions={completions} flagRequired />
    </>
  );
}

export default function MyRecordsPage() {
  const { t } = useI18n();
  const [people, setPeople] = useState([]);
  const [scope, setScope] = useState('');
  const [teamError, setTeamError] = useState('');
  const [teamLoaded, setTeamLoaded] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [ownTally, setOwnTally] = useState({ expired: 0, expiringSoon: 0, required: 0 });
  const [staffQuery, setStaffQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetchMyTeam();
        if (!response.ok) throw new Error(response.error || t('myRecords.teamError'));
        if (cancelled) return;
        setPeople(Array.isArray(response.people) ? response.people : []);
        setScope(response.scope || '');
        setOwnTally({
          expired: Number(response.self?.expired) || 0,
          expiringSoon: Number(response.self?.expiringSoon) || 0,
          required: Number(response.self?.required) || 0,
        });
      } catch (err) {
        if (!cancelled) setTeamError(err.message || t('myRecords.teamError'));
      } finally {
        if (!cancelled) setTeamLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [t]);

  const hasStaff = people.length > 0;
  const visiblePeople = useMemo(() => {
    const query = staffQuery.trim().toLowerCase();
    if (!query) return people;
    return people.filter((person) => (
      [person.fullName, person.email, person.jobRole, person.department]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(query)
    ));
  }, [people, staffQuery]);
  const selected = people.find((person) => person.uid === openId);
  const hint = scope === 'all'
    ? t('myRecords.allHint')
    : scope === 'director'
      ? t('myRecords.directorHint')
      : scope === 'manager' || scope === 'senior_manager'
        ? t('myRecords.seniorHint')
        : '';

  function toggleSection(id) {
    setOpenId((current) => (current === id ? null : id));
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-cl-fg">
          {selected ? selected.fullName : t('myRecords.title')}
        </h2>
        {(selected || openId === '') && (
          <p className="mt-1 text-sm text-cl-muted">
            {selected
              ? t('myRecords.staffSubtitle', { name: selected.fullName })
              : t('myRecords.subtitle')}
          </p>
        )}
      </div>

      {teamError ? <p className="text-sm text-rose-300">{teamError}</p> : null}

      {hasStaff && (
        <div className="space-y-3">
          <input
            className="cl-input"
            value={staffQuery}
            onChange={(event) => setStaffQuery(event.target.value)}
            placeholder={t('myRecords.staffSearch')}
          />
          <StaffRecordTabs
            people={visiblePeople}
            openId={openId}
            onToggle={toggleSection}
            ownLabel={t('myRecords.ownTab')}
            hint={hint}
            ownTally={ownTally}
            expiredLabel={t('status.expired')}
            expiringLabel={t('status.expiringSoon')}
            requiredLabel={t('status.required')}
            renderRecords={(employeeUid) => <RecordsBody employeeUid={employeeUid} />}
          />
          {staffQuery.trim() && visiblePeople.length === 0 ? (
            <p className="text-sm text-cl-muted">{t('myRecords.noStaffMatch')}</p>
          ) : null}
        </div>
      )}

      {teamLoaded && !hasStaff && <RecordsBody employeeUid="" />}
    </div>
  );
}
