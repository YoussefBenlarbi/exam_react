import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LoaderCircle,
  Menu,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";

export const navItems = [
  { id: "dashboard", label: "Aperçu", icon: LayoutDashboard },
  { id: "students", label: "Étudiants", icon: Users },
  { id: "subjects", label: "Matières", icon: BookOpen },
  { id: "scores", label: "Notes", icon: ClipboardCheck },
];

export function Sidebar({ page, setPage, open, setOpen }) {
  return (
    <>
      {open && <button className="sidebar-scrim" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? "is-open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">
            <GraduationCap size={24} strokeWidth={2.2} />
          </span>
          <span>scholar.</span>
        </div>

        <div className="workspace-label">Espace de travail</div>
        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${page === item.id ? "active" : ""}`}
                onClick={() => {
                  setPage(item.id);
                  setOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-note">
          <Sparkles size={19} />
          <div>
            <strong>Restez curieux.</strong>
            <p>Un bon apprentissage commence par des progrès visibles.</p>
          </div>
        </div>

        <div className="sidebar-user">
          <span className="avatar avatar-small">AM</span>
          <div>
            <strong>Administrateur</strong>
            <span>Gestion scolaire</span>
          </div>
          <ChevronDown size={16} />
        </div>
      </aside>
    </>
  );
}

export function Topbar({ page, onMenu }) {
  const labels = {
    dashboard: "Aperçu",
    students: "Étudiants",
    subjects: "Matières",
    scores: "Notes",
  };

  return (
    <header className="topbar">
      <button className="icon-button mobile-menu" onClick={onMenu}>
        <Menu size={21} />
      </button>
      <div>
        <span className="eyebrow">Gestion des étudiants</span>
        <h1>{labels[page]}</h1>
      </div>
      <div className="topbar-actions">
        <span className="status-dot" />
        <span>REST API</span>
      </div>
    </header>
  );
}

export function PageIntro({ eyebrow, title, description, action }) {
  return (
    <div className="page-intro">
      <div>
        <span className="section-kicker">{eyebrow}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder = "Rechercher..." }) {
  return (
    <label className="search-box">
      <Search size={18} />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button type="button" onClick={() => onChange("")}>
          <X size={15} />
        </button>
      )}
    </label>
  );
}

export function Modal({ title, subtitle, children, onClose, wide = false }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className={`modal ${wide ? "modal-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function EmptyState({ icon: Icon = Users, title, description, action }) {
  return (
    <div className="empty-state">
      <span>
        <Icon size={24} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function LoadingState() {
  return (
    <div className="state-panel">
      <LoaderCircle className="spin" size={28} />
      <h2>Ouverture de votre espace</h2>
      <p>Chargement des dernières données scolaires…</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-panel error-panel">
      <AlertCircle size={29} />
      <h2>Impossible de joindre le backend</h2>
      <p>{message}</p>
      <button className="primary-button" onClick={onRetry}>
        Réessayer
      </button>
      <small>Vérifiez que WildFly est démarré et que l’URL de l’API est correcte.</small>
    </div>
  );
}

export function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className={`toast ${toast.type === "error" ? "toast-error" : ""}`}>
      {toast.type === "error" ? (
        <AlertCircle size={19} />
      ) : (
        <CheckCircle2 size={19} />
      )}
      <span>{toast.message}</span>
    </div>
  );
}
