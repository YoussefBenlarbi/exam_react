import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  CircleUserRound,
  ClipboardCheck,
  Clock3,
  Edit3,
  FileDown,
  Mail,
  MoreHorizontal,
  Plus,
  RefreshCw,
  SearchX,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { api } from "./api";
import {
  emptyScore,
  emptyStudent,
  emptySubject,
  examTypes,
  formatDate,
  formatGrade,
  getExamTypeLabel,
  initials,
  scoreTone,
  toBackendScore,
  toTwentyPoint,
} from "./data";
import {
  EmptyState,
  ErrorState,
  Field,
  LoadingState,
  Modal,
  PageIntro,
  SearchBox,
  Sidebar,
  Toast,
  Topbar,
} from "./components";

function App() {
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [studentData, subjectData, scoreData] = await Promise.all([
        api.students.list(),
        api.subjects.list(),
        api.scores.list(),
      ]);
      setStudents(studentData);
      setSubjects(subjectData);
      setScores(scoreData);
    } catch (requestError) {
      setError(requestError.message || "L’API est indisponible.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timeout);
  }, [toast]);

  const notify = (message, type = "success") => setToast({ message, type });

  const mutations = {
    students: async (action, payload, id) => {
      const result = await api.students[action](...(id ? [id, payload] : [payload]));
      await loadData();
      return result;
    },
    subjects: async (action, payload, id) => {
      const result = await api.subjects[action](...(id ? [id, payload] : [payload]));
      await loadData();
      return result;
    },
    scores: async (action, payload, id) => {
      const result = await api.scores[action](...(id ? [id, payload] : [payload]));
      await loadData();
      return result;
    },
  };

  const remove = async (resource, id, label) => {
    try {
      await api[resource].remove(id);
      await loadData();
      notify(`${label} supprimé`);
    } catch (requestError) {
      notify(requestError.message, "error");
      throw requestError;
    }
  };

  const shared = { students, subjects, scores, mutations, remove, notify };

  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        setPage={setPage}
        open={sidebarOpen}
        setOpen={setSidebarOpen}
      />
      <main className="main">
        <Topbar page={page} onMenu={() => setSidebarOpen(true)} />
        <div className="content">
          {loading && students.length === 0 ? (
            <LoadingState />
          ) : error ? (
            <ErrorState message={error} onRetry={loadData} />
          ) : (
            <>
              {page === "dashboard" && (
                <Dashboard {...shared} setPage={setPage} refresh={loadData} />
              )}
              {page === "students" && <StudentsPage {...shared} />}
              {page === "subjects" && <SubjectsPage {...shared} />}
              {page === "scores" && <ScoresPage {...shared} />}
            </>
          )}
        </div>
      </main>
      <Toast toast={toast} />
    </div>
  );
}

function Dashboard({ students, subjects, scores, setPage, refresh }) {
  const average = scores.length
    ? scores.reduce(
        (sum, item) => sum + (toTwentyPoint(item.score) || 0),
        0,
      ) / scores.length
    : 0;
  const passRate = scores.length
    ? (scores.filter((item) => toTwentyPoint(item.score) >= 10).length /
        scores.length) *
      100
    : 0;

  const studentMap = useMemo(
    () => Object.fromEntries(students.map((item) => [item.id, item])),
    [students],
  );
  const subjectMap = useMemo(
    () => Object.fromEntries(subjects.map((item) => [item.id, item])),
    [subjects],
  );

  const subjectPerformance = subjects
    .map((subject) => {
      const entries = scores.filter((item) => item.subjectId === subject.id);
      return {
        ...subject,
        average: entries.length
          ? entries.reduce(
              (sum, item) => sum + toTwentyPoint(item.score),
              0,
            ) /
            entries.length
          : 0,
        count: entries.length,
      };
    })
    .sort((a, b) => b.average - a.average)
    .slice(0, 4);

  const topStudents = students
    .map((student) => {
      const entries = scores.filter((item) => item.studentId === student.id);
      return {
        ...student,
        average: entries.length
          ? entries.reduce(
              (sum, item) => sum + toTwentyPoint(item.score),
              0,
            ) /
            entries.length
          : 0,
        count: entries.length,
      };
    })
    .filter((student) => student.count)
    .sort((a, b) => b.average - a.average)
    .slice(0, 4);

  return (
    <div className="page">
      <div className="welcome-banner">
        <div>
          <span className="banner-pill">
            <CalendarDays size={15} /> Synthèse académique
          </span>
          <h2>Ravi de vous revoir.</h2>
          <p>
            Voici les dernières informations sur vos étudiants et leurs résultats.
          </p>
        </div>
        <div className="banner-art" aria-hidden="true">
          <span className="art-orbit orbit-one" />
          <span className="art-orbit orbit-two" />
          <span className="art-book">
            <BookOpen size={45} />
          </span>
          <span className="art-check">
            <Check size={18} />
          </span>
        </div>
      </div>

      <div className="metric-grid">
        <Metric
          icon={Users}
          label="Total des étudiants"
          value={students.length}
          note="Étudiants actifs"
          tone="green"
        />
        <Metric
          icon={BookOpen}
          label="Matières actives"
          value={subjects.length}
          note={`${subjects.reduce((sum, item) => sum + Number(item.credits || 0), 0)} crédits`}
          tone="purple"
        />
        <Metric
          icon={TrendingUp}
          label="Moyenne générale"
          value={formatGrade(average)}
          note={average >= 14 ? "Très bons résultats" : "Progression possible"}
          tone="orange"
          trend={average >= 14 ? "up" : "down"}
        />
        <Metric
          icon={ClipboardCheck}
          label="Taux de réussite"
          value={`${passRate.toFixed(0)}%`}
          note={`${scores.length} évaluations`}
          tone="blue"
        />
      </div>

      <div className="dashboard-grid">
        <section className="panel performance-panel">
          <PanelHead
            title="Résultats par matière"
            subtitle="Moyenne sur 20 pour chaque matière"
            action={
              <button className="text-button" onClick={() => setPage("subjects")}>
                Voir les matières <ArrowRight size={15} />
              </button>
            }
          />
          {subjectPerformance.length ? (
            <div className="bar-list">
              {subjectPerformance.map((subject) => (
                <div className="bar-row" key={subject.id}>
                  <div className="bar-meta">
                    <span>{subject.code}</span>
                    <strong>{formatGrade(subject.average)}</strong>
                  </div>
                  <div className="bar-track">
                    <span style={{ width: `${subject.average * 5}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={BookOpen}
              title="Aucun résultat"
              description="Les moyennes par matière apparaîtront ici."
            />
          )}
        </section>

        <section className="panel">
          <PanelHead
            title="Meilleurs étudiants"
            subtitle="Les moyennes les plus élevées"
            action={
              <button className="icon-button subtle" onClick={refresh}>
                <RefreshCw size={17} />
              </button>
            }
          />
          {topStudents.length ? (
            <div className="rank-list">
              {topStudents.map((student, index) => (
                <div className="rank-row" key={student.id}>
                  <span className={`rank rank-${index + 1}`}>{index + 1}</span>
                  <span className={`avatar avatar-${(student.id % 4) + 1}`}>
                    {initials(student.firstName, student.lastName)}
                  </span>
                  <div className="rank-name">
                    <strong>
                      {student.firstName} {student.lastName}
                    </strong>
                    <span>{student.count} évaluations</span>
                  </div>
                  <strong className="rank-score">{formatGrade(student.average)}</strong>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Users}
              title="Aucun classement"
              description="Ajoutez des notes pour afficher les moyennes."
            />
          )}
        </section>
      </div>

      <section className="panel recent-panel">
        <PanelHead
          title="Évaluations récentes"
          subtitle="Dernières notes enregistrées"
          action={
            <button className="text-button" onClick={() => setPage("scores")}>
              Tout afficher <ArrowRight size={15} />
            </button>
          }
        />
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Étudiant</th>
                <th>Matière</th>
                <th>Évaluation</th>
                <th>Date</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {[...scores]
                .sort((a, b) => String(b.examDate).localeCompare(String(a.examDate)))
                .slice(0, 5)
                .map((item) => {
                  const student = studentMap[item.studentId];
                  const subject = subjectMap[item.subjectId];
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="person-cell">
                          <span className="avatar avatar-tiny">
                            {initials(student?.firstName, student?.lastName)}
                          </span>
                          <strong>
                            {student
                              ? `${student.firstName} ${student.lastName}`
                              : `Étudiant n°${item.studentId}`}
                          </strong>
                        </div>
                      </td>
                      <td>
                        <span className="subject-code">
                          {subject?.code || `#${item.subjectId}`}
                        </span>
                      </td>
                      <td>{getExamTypeLabel(item.examType)}</td>
                      <td>{formatDate(item.examDate)}</td>
                      <td>
                        <ScorePill value={item.score} />
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Metric({ icon: Icon, label, value, note, tone, trend }) {
  return (
    <article className="metric-card">
      <span className={`metric-icon ${tone}`}>
        <Icon size={21} />
      </span>
      <div className="metric-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>
          {trend === "up" && <ArrowUpRight size={14} />}
          {trend === "down" && <ArrowDownRight size={14} />}
          {note}
        </small>
      </div>
    </article>
  );
}

function PanelHead({ title, subtitle, action }) {
  return (
    <div className="panel-head">
      <div>
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function StudentsPage({
  students,
  subjects,
  scores,
  mutations,
  remove,
  notify,
}) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const filtered = students.filter((student) =>
    `${student.firstName} ${student.lastName} ${student.email || ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const openForm = (student = null) => {
    setEditing(student);
    setForm(
      student
        ? {
            firstName: student.firstName,
            lastName: student.lastName,
            email: student.email || "",
            dateOfBirth: student.dateOfBirth || "",
          }
        : { ...emptyStudent },
    );
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await mutations.students(
        editing ? "update" : "create",
        form,
        editing?.id,
      );
      notify(editing ? "Étudiant modifié" : "Étudiant ajouté");
      setEditing(null);
      setForm(null);
    } catch (requestError) {
      notify(requestError.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <PageIntro
        eyebrow="Communauté"
        title="Vos étudiants"
        description="Centralisez les informations de chaque étudiant."
        action={
          <button className="primary-button" onClick={() => openForm()}>
            <UserPlus size={18} /> Ajouter un étudiant
          </button>
        }
      />
      <section className="panel resource-panel">
        <div className="resource-toolbar">
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Rechercher par nom ou email..."
          />
          <span className="result-count">
            {filtered.length} {filtered.length === 1 ? "étudiant" : "étudiants"}
          </span>
        </div>
        {filtered.length ? (
          <div className="table-wrap">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Étudiant</th>
                  <th>Adresse email</th>
                  <th>Date de naissance</th>
                  <th>Identifiant</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div className="person-cell">
                        <span className={`avatar avatar-${(student.id % 4) + 1}`}>
                          {initials(student.firstName, student.lastName)}
                        </span>
                        <div>
                          <strong>
                            {student.firstName} {student.lastName}
                          </strong>
                          <span>Étudiant actif</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="with-icon">
                        <Mail size={15} /> {student.email || "Non renseigné"}
                      </span>
                    </td>
                    <td>{formatDate(student.dateOfBirth)}</td>
                    <td>
                      <span className="id-chip">ST-{String(student.id).padStart(3, "0")}</span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-button download"
                          title="Télécharger le bulletin"
                          aria-label={`Télécharger le bulletin de ${student.firstName} ${student.lastName}`}
                          onClick={async () => {
                            try {
                              const { downloadReportCard } = await import(
                                "./reportCard"
                              );
                              downloadReportCard(student, subjects, scores);
                              notify("Bulletin téléchargé");
                            } catch {
                              notify("Impossible de générer le bulletin", "error");
                            }
                          }}
                        >
                          <FileDown size={17} />
                        </button>
                        <button className="icon-button" onClick={() => openForm(student)}>
                          <Edit3 size={17} />
                        </button>
                        <button
                          className="icon-button danger"
                          onClick={() => setDeleting(student)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={search ? SearchX : Users}
            title={search ? "Aucun étudiant trouvé" : "Ajoutez votre premier étudiant"}
            description={
              search
                ? "Essayez un autre nom ou une autre adresse email."
                : "Les profils des étudiants apparaîtront ici."
            }
          />
        )}
      </section>

      {form && (
        <Modal
          title={editing ? "Modifier l’étudiant" : "Ajouter un étudiant"}
          subtitle="Renseignez les informations personnelles de l’étudiant."
          onClose={() => {
            setEditing(null);
            setForm(null);
          }}
        >
          <form onSubmit={save}>
            <div className="form-grid">
              <Field label="Prénom">
                <input
                  required
                  autoFocus
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                  placeholder="Ex. Nadia"
                />
              </Field>
              <Field label="Nom">
                <input
                  required
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                  placeholder="Ex. Alami"
                />
              </Field>
              <Field label="Adresse email">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="nadia@example.com"
                />
              </Field>
              <Field label="Date de naissance">
                <input
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) =>
                    setForm({ ...form, dateOfBirth: e.target.value })
                  }
                />
              </Field>
            </div>
            <FormActions saving={saving} onCancel={() => setForm(null)} />
          </form>
        </Modal>
      )}

      {deleting && (
        <DeleteDialog
          name={`${deleting.firstName} ${deleting.lastName}`}
          type="étudiant"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await remove("students", deleting.id, "Étudiant");
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

function SubjectsPage({ subjects, scores, mutations, remove, notify }) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const filtered = subjects.filter((subject) =>
    `${subject.name} ${subject.code} ${subject.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const openForm = (subject = null) => {
    setEditing(subject);
    setForm(
      subject
        ? {
            name: subject.name,
            code: subject.code,
            description: subject.description || "",
            credits: subject.credits || 0,
          }
        : { ...emptySubject },
    );
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await mutations.subjects(
        editing ? "update" : "create",
        { ...form, credits: Number(form.credits) },
        editing?.id,
      );
      notify(editing ? "Matière modifiée" : "Matière créée");
      setEditing(null);
      setForm(null);
    } catch (requestError) {
      notify(requestError.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <PageIntro
        eyebrow="Programme"
        title="Matières et cours"
        description="Organisez les matières de votre programme académique."
        action={
          <button className="primary-button" onClick={() => openForm()}>
            <Plus size={18} /> Nouvelle matière
          </button>
        }
      />
      <div className="subject-toolbar">
        <SearchBox
          value={search}
          onChange={setSearch}
          placeholder="Rechercher une matière..."
        />
        <span className="result-count">{filtered.length} matières</span>
      </div>
      {filtered.length ? (
        <div className="subject-grid">
          {filtered.map((subject, index) => {
            const subjectScores = scores.filter(
              (item) => item.subjectId === subject.id,
            );
            const avg = subjectScores.length
              ? subjectScores.reduce(
                  (sum, item) => sum + toTwentyPoint(item.score),
                  0,
                ) /
                subjectScores.length
              : 0;
            return (
              <article className={`subject-card subject-tone-${index % 4}`} key={subject.id}>
                <div className="subject-card-head">
                  <span className="subject-icon">
                    <BookOpen size={22} />
                  </span>
                  <div className="row-actions">
                    <button className="icon-button" onClick={() => openForm(subject)}>
                      <Edit3 size={16} />
                    </button>
                    <button
                      className="icon-button danger"
                      onClick={() => setDeleting(subject)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <span className="subject-code">{subject.code}</span>
                <h3>{subject.name}</h3>
                <p>{subject.description || "Aucune description renseignée."}</p>
                <div className="subject-stats">
                  <div>
                    <strong>{subject.credits || 0}</strong>
                    <span>Crédits</span>
                  </div>
                  <div>
                    <strong>{subjectScores.length}</strong>
                    <span>Notes</span>
                  </div>
                  <div>
                    <strong>{subjectScores.length ? formatGrade(avg) : "—"}</strong>
                    <span>Moyenne</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="panel">
          <EmptyState
            icon={search ? SearchX : BookOpen}
            title={search ? "Aucune matière trouvée" : "Aucune matière"}
            description="Créez une matière pour organiser le programme."
          />
        </section>
      )}

      {form && (
        <Modal
          title={editing ? "Modifier la matière" : "Créer une matière"}
          subtitle="Définissez son identité et son nombre de crédits."
          onClose={() => {
            setForm(null);
            setEditing(null);
          }}
        >
          <form onSubmit={save}>
            <div className="form-grid">
              <Field label="Nom de la matière">
                <input
                  required
                  autoFocus
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ex. Mathématiques"
                />
              </Field>
              <Field label="Code de la matière">
                <input
                  required
                  value={form.code}
                  onChange={(e) =>
                    setForm({ ...form, code: e.target.value.toUpperCase() })
                  }
                  placeholder="Ex. MATH101"
                />
              </Field>
              <Field label="Crédits">
                <input
                  required
                  type="number"
                  min="0"
                  max="30"
                  value={form.credits}
                  onChange={(e) => setForm({ ...form, credits: e.target.value })}
                />
              </Field>
              <Field label="Description">
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Courte description de la matière..."
                  rows="4"
                />
              </Field>
            </div>
            <FormActions saving={saving} onCancel={() => setForm(null)} />
          </form>
        </Modal>
      )}

      {deleting && (
        <DeleteDialog
          name={deleting.name}
          type="matière"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await remove("subjects", deleting.id, "Matière");
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

function ScoresPage({ students, subjects, scores, mutations, remove, notify }) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const studentMap = Object.fromEntries(students.map((item) => [item.id, item]));
  const subjectMap = Object.fromEntries(subjects.map((item) => [item.id, item]));
  const filtered = scores.filter((item) => {
    const student = studentMap[item.studentId];
    const subject = subjectMap[item.subjectId];
    return `${student?.firstName || ""} ${student?.lastName || ""} ${
      subject?.name || ""
    } ${subject?.code || ""} ${item.examType || ""}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  const openForm = (score = null) => {
    setEditing(score);
    setForm(
      score
        ? {
            studentId: score.studentId,
            subjectId: score.subjectId,
            score: toTwentyPoint(score.score),
            examDate: score.examDate || "",
            examType: score.examType || "MIDTERM",
          }
        : { ...emptyScore },
    );
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      studentId: Number(form.studentId),
      subjectId: Number(form.subjectId),
      score: toBackendScore(form.score),
    };
    try {
      await mutations.scores(editing ? "update" : "create", payload, editing?.id);
      notify(editing ? "Note modifiée" : "Note enregistrée");
      setEditing(null);
      setForm(null);
    } catch (requestError) {
      notify(requestError.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <PageIntro
        eyebrow="Évaluation"
        title="Notes et résultats"
        description="Enregistrez les évaluations et suivez la progression académique."
        action={
          <button
            className="primary-button"
            onClick={() => openForm()}
            disabled={!students.length || !subjects.length}
          >
            <Plus size={18} /> Ajouter une note
          </button>
        }
      />
      <section className="panel resource-panel">
        <div className="resource-toolbar">
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Rechercher un étudiant, une matière ou un type..."
          />
          <span className="result-count">{filtered.length} résultats</span>
        </div>
        {filtered.length ? (
          <div className="table-wrap">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Étudiant</th>
                  <th>Matière</th>
                  <th>Évaluation</th>
                  <th>Date</th>
                  <th>Note</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const student = studentMap[item.studentId];
                  const subject = subjectMap[item.subjectId];
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="person-cell">
                          <span className="avatar avatar-tiny">
                            {initials(student?.firstName, student?.lastName)}
                          </span>
                          <strong>
                            {student
                              ? `${student.firstName} ${student.lastName}`
                              : `Étudiant n°${item.studentId}`}
                          </strong>
                        </div>
                      </td>
                      <td>
                        <div className="subject-table-cell">
                          <strong>{subject?.name || "Matière inconnue"}</strong>
                          <span>{subject?.code || `#${item.subjectId}`}</span>
                        </div>
                      </td>
                      <td>
                        <span className="exam-chip">
                          {getExamTypeLabel(item.examType)}
                        </span>
                      </td>
                      <td>{formatDate(item.examDate)}</td>
                      <td>
                        <ScorePill value={item.score} />
                      </td>
                      <td>
                        <div className="row-actions">
                          <button className="icon-button" onClick={() => openForm(item)}>
                            <Edit3 size={17} />
                          </button>
                          <button
                            className="icon-button danger"
                            onClick={() => setDeleting(item)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={search ? SearchX : ClipboardCheck}
            title={search ? "Aucun résultat trouvé" : "Aucune note enregistrée"}
            description={
              !students.length || !subjects.length
                ? "Ajoutez d’abord un étudiant et une matière."
                : "Ajoutez une évaluation pour commencer le suivi."
            }
          />
        )}
      </section>

      {form && (
        <Modal
          title={editing ? "Modifier la note" : "Ajouter une note"}
          subtitle="Associez un étudiant, une matière et un résultat."
          onClose={() => {
            setForm(null);
            setEditing(null);
          }}
        >
          <form onSubmit={save}>
            <div className="form-grid">
              <Field label="Étudiant">
                <select
                  required
                  autoFocus
                  value={form.studentId}
                  onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                >
                  <option value="">Sélectionner un étudiant</option>
                  {students.map((student) => (
                    <option value={student.id} key={student.id}>
                      {student.firstName} {student.lastName}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Matière">
                <select
                  required
                  value={form.subjectId}
                  onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                >
                  <option value="">Sélectionner une matière</option>
                  {subjects.map((subject) => (
                    <option value={subject.id} key={subject.id}>
                      {subject.code} — {subject.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Note" hint="Valeur comprise entre 0 et 20">
                <input
                  required
                  type="number"
                  min="0"
                  max="20"
                  step="0.1"
                  value={form.score}
                  onChange={(e) => setForm({ ...form, score: e.target.value })}
                  placeholder="17.0"
                />
              </Field>
              <Field label="Type d’évaluation">
                <select
                  value={form.examType}
                  onChange={(e) => setForm({ ...form, examType: e.target.value })}
                >
                  {examTypes.map((type) => (
                    <option value={type} key={type}>
                      {getExamTypeLabel(type)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Date de l’évaluation">
                <input
                  type="date"
                  value={form.examDate}
                  onChange={(e) => setForm({ ...form, examDate: e.target.value })}
                />
              </Field>
            </div>
            <FormActions saving={saving} onCancel={() => setForm(null)} />
          </form>
        </Modal>
      )}

      {deleting && (
        <DeleteDialog
          name={`la note de ${
            studentMap[deleting.studentId]?.firstName || "l’étudiant"
          }`}
          type="note"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await remove("scores", deleting.id, "Note");
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

function FormActions({ saving, onCancel }) {
  return (
    <div className="form-actions">
      <button type="button" className="secondary-button" onClick={onCancel}>
        Annuler
      </button>
      <button className="primary-button" disabled={saving}>
        {saving ? "Enregistrement…" : "Enregistrer"}
      </button>
    </div>
  );
}

function DeleteDialog({ name, type, onClose, onConfirm }) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal title={`Supprimer : ${type}`} onClose={onClose}>
      <div className="delete-copy">
        <span className="delete-icon">
          <Trash2 size={23} />
        </span>
        <p>
          L’élément <strong>{name}</strong> sera supprimé définitivement. Cette
          action est irréversible.
        </p>
      </div>
      <div className="form-actions">
        <button className="secondary-button" onClick={onClose}>
          Conserver
        </button>
        <button
          className="danger-button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await onConfirm();
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? "Suppression…" : "Oui, supprimer"}
        </button>
      </div>
    </Modal>
  );
}

function ScorePill({ value }) {
  const grade = toTwentyPoint(value);
  return (
    <span className={`score-pill ${scoreTone(grade)}`}>
      {formatGrade(grade)}
    </span>
  );
}

export default App;
