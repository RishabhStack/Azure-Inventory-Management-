import {
  Cloud,
  Server,
  Database,
  Github,
  Globe,
  Monitor,
  ArrowDown,
  User,
  LayoutDashboard,
  FlaskConical,
  HardDrive,
  Activity,
  CheckCircle2,
  ShieldCheck,
  Settings,
  Layers,
} from 'lucide-react';

export default function CloudStatus() {
  const isAzure = false;

  return (
    <div className="space-y-6">
      {/* Environment Banner */}
      <div className={`card p-5 ${isAzure ? 'bg-sky-50 border-sky-200' : 'bg-slate-50 border-slate-200'}`}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${isAzure ? 'bg-sky-500' : 'bg-slate-600'}`}>
              <Cloud className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Cloud Integration Status</h3>
              <p className="text-sm text-slate-500">
                {isAzure ? 'Azure Cloud Environment' : 'Development Environment — Azure Deployment Ready'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-dot" />
              Application Online
            </span>
          </div>
        </div>
      </div>

      {/* Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatusCard
          icon={<Cloud className="h-5 w-5" />}
          label="Cloud Provider"
          value="Microsoft Azure"
          status="ready"
          note="Target deployment platform"
        />
        <StatusCard
          icon={<Server className="h-5 w-5" />}
          label="Application Hosting"
          value="Azure App Service"
          status="ready"
          note="Deployment-ready configuration"
        />
        <StatusCard
          icon={<Database className="h-5 w-5" />}
          label="Database"
          value={isAzure ? 'Azure SQL Database' : 'Supabase (PostgreSQL)'}
          status={isAzure ? 'connected' : 'connected'}
          note={isAzure ? 'Azure SQL Connected' : 'Local fallback active — Azure SQL ready'}
        />
        <StatusCard
          icon={<FlaskConical className="h-5 w-5" />}
          label="Backend Framework"
          value="Python / Flask"
          status="ready"
          note="Conceptual backend architecture"
        />
        <StatusCard
          icon={<Github className="h-5 w-5" />}
          label="Version Control"
          value="GitHub"
          status="ready"
          note="Source code repository"
        />
        <StatusCard
          icon={<Activity className="h-5 w-5" />}
          label="Monitoring"
          value="Azure Monitor / App Insights"
          status="ready"
          note="Optional monitoring layer"
        />
      </div>

      {/* Cloud Architecture Diagram */}
      <div className="card p-6">
        <h3 className="font-bold text-slate-900 text-lg mb-1">Cloud Architecture</h3>
        <p className="text-sm text-slate-500 mb-6">
          The web application is designed to run on Microsoft Azure App Service, with
          inventory and transaction data stored in Azure SQL Database.
        </p>

        <div className="flex flex-col items-center gap-2 py-4">
          <ArchNode icon={<User className="h-5 w-5" />} label="User / Browser" sublabel="HTTPS Request" color="navy" />
          <ArchArrow />
          <ArchNode icon={<LayoutDashboard className="h-5 w-5" />} label="Web Dashboard" sublabel="Frontend Application" color="steel" />
          <ArchArrow />
          <ArchNode icon={<FlaskConical className="h-5 w-5" />} label="Flask Backend" sublabel="Python API Server" color="accent" />
          <ArchArrow />
          <ArchNode icon={<Server className="h-5 w-5" />} label="Azure App Service" sublabel="Application Hosting" color="navy" />
          <ArchArrow />
          <ArchNode icon={<Database className="h-5 w-5" />} label="Azure SQL Database" sublabel="Data Persistence" color="steel" />
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="h-4 w-4 text-navy-600" />
            <p className="text-sm font-semibold text-slate-700">Architecture Notes</p>
          </div>
          <ul className="space-y-2 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-navy-400 mt-2 flex-shrink-0" />
              The browser communicates with the Flask backend over HTTPS for secure data transmission.
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-navy-400 mt-2 flex-shrink-0" />
              Flask handles authentication, business logic, and database operations using parameterized queries.
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-navy-400 mt-2 flex-shrink-0" />
              Azure App Service hosts the application with auto-scaling and TLS termination.
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-navy-400 mt-2 flex-shrink-0" />
              Azure SQL Database provides managed relational storage with automated backups.
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-navy-400 mt-2 flex-shrink-0" />
              Azure Monitor / Application Insights can be added for telemetry and performance tracking.
            </li>
          </ul>
        </div>
      </div>

      {/* Data Flow Demonstration */}
      <div className="card p-6">
        <h3 className="font-bold text-slate-900 text-lg mb-1">Data Flow Demonstration</h3>
        <p className="text-sm text-slate-500 mb-6">
          How a stock subtraction flows through the system: Browser → Server → Database → Updated Data
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Flow steps */}
          <div className="space-y-3">
            <FlowStep
              num="1"
              icon={<User className="h-4 w-4" />}
              title="User Action"
              desc="User clicks 'Subtract 500 KG' on Steel Rod"
              color="navy"
            />
            <FlowStep
              num="2"
              icon={<Globe className="h-4 w-4" />}
              title="Server Request"
              desc="Browser sends POST request to Flask backend"
              color="steel"
            />
            <FlowStep
              num="3"
              icon={<Settings className="h-4 w-4" />}
              title="Backend Processing"
              desc="Flask validates input and checks available stock"
              color="accent"
            />
            <FlowStep
              num="4"
              icon={<Database className="h-4 w-4" />}
              title="Database Update"
              desc="SQL UPDATE: 5000 → 4500 KG, INSERT transaction record"
              color="navy"
            />
            <FlowStep
              num="5"
              icon={<LayoutDashboard className="h-4 w-4" />}
              title="Dashboard Update"
              desc="UI refreshes: inventory table, stats, charts, timestamps"
              color="steel"
            />
          </div>

          {/* Example */}
          <div className="rounded-xl bg-navy-950 p-5 text-white">
            <p className="text-xs font-semibold text-navy-300 uppercase tracking-wider mb-4">
              Live Example
            </p>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-accent-400 font-mono">Subtract 500 KG</span>
              </div>
              <div className="flex items-center gap-2 text-navy-400">
                <ArrowDown className="h-4 w-4" />
                <span>Flask processes request</span>
              </div>
              <div className="flex items-center gap-2 text-navy-400">
                <ArrowDown className="h-4 w-4" />
                <span>Database changes:</span>
              </div>
              <div className="ml-6 rounded-lg bg-navy-900 px-4 py-2.5 font-mono text-sm">
                <span className="text-red-400">5000</span>
                <span className="text-navy-400 mx-2">→</span>
                <span className="text-emerald-400 font-bold">4500 KG</span>
              </div>
              <div className="flex items-center gap-2 text-navy-400">
                <ArrowDown className="h-4 w-4" />
                <span>Transaction recorded</span>
              </div>
              <div className="ml-6 rounded-lg bg-navy-900 px-4 py-2.5 font-mono text-xs text-slate-300">
                SUBTRACT | -500 KG | Prev: 5000 | New: 4500
              </div>
              <div className="flex items-center gap-2 text-navy-400">
                <ArrowDown className="h-4 w-4" />
                <span>Dashboard displays 4500 KG</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Deployment Readiness */}
      <div className="card p-6">
        <h3 className="font-bold text-slate-900 text-lg mb-1">Azure Deployment Readiness</h3>
        <p className="text-sm text-slate-500 mb-5">
          The application is structured for deployment to Azure App Service with environment-variable-based configuration.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { label: 'Environment variable configuration', done: true },
            { label: 'Database abstraction layer (SQLite/Azure SQL)', done: true },
            { label: 'Password hashing (no plaintext storage)', done: true },
            { label: 'Role-based access control', done: true },
            { label: 'Session-based authentication', done: true },
            { label: 'Input validation on all forms', done: true },
            { label: 'Parameterized queries / ORM', done: true },
            { label: 'Production-friendly Flask config', done: true },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-100">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
              <span className="text-sm text-slate-700">{item.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-5 pt-5 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Environment Variables</p>
          <div className="rounded-lg bg-navy-950 p-4 font-mono text-xs text-navy-200 space-y-1.5">
            <div><span className="text-accent-400">DATABASE_URL</span>=<span className="text-slate-500"># Azure SQL connection string</span></div>
            <div><span className="text-accent-400">SECRET_KEY</span>=<span className="text-slate-500"># Flask session secret</span></div>
            <div><span className="text-accent-400">FLASK_ENV</span>=<span className="text-slate-500"># production</span></div>
          </div>
          <p className="text-xs text-slate-400 mt-3 flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" />
            No real passwords or API keys are exposed in the application code.
          </p>
        </div>
      </div>

      {/* Security note */}
      <div className="card p-5 bg-navy-50 border-navy-100">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-navy-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-navy-800">Basic application-level security controls implemented.</p>
            <p className="text-xs text-navy-600 mt-1">
              Password hashing, session-based authentication, role-based authorization, input validation,
              and parameterized queries. This is not enterprise-grade security — it is appropriate for a
              student cloud project demonstration.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusCard({
  icon,
  label,
  value,
  status,
  note,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  status: 'connected' | 'ready';
  note: string;
}) {
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-lg bg-navy-100 flex items-center justify-center text-navy-700">
          {icon}
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
            status === 'connected'
              ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
              : 'bg-amber-50 text-amber-600 border border-amber-200'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${status === 'connected' ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse-dot`} />
          {status === 'connected' ? 'Connected' : 'Ready'}
        </span>
      </div>
      <p className="text-xs text-slate-500 uppercase tracking-wide">{label}</p>
      <p className="text-sm font-bold text-slate-900 mt-0.5">{value}</p>
      <p className="text-xs text-slate-400 mt-1">{note}</p>
    </div>
  );
}

function ArchNode({
  icon,
  label,
  sublabel,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  sublabel: string;
  color: 'navy' | 'steel' | 'accent';
}) {
  const colors = {
    navy: 'bg-navy-900 text-white border-navy-700',
    steel: 'bg-steel-700 text-white border-steel-600',
    accent: 'bg-accent-500 text-white border-accent-600',
  };
  return (
    <div className={`flex items-center gap-3 px-5 py-3 rounded-xl border ${colors[color]} shadow-sm min-w-[240px]`}>
      <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-sm font-bold">{label}</p>
        <p className="text-xs opacity-70">{sublabel}</p>
      </div>
    </div>
  );
}

function ArchArrow() {
  return (
    <div className="flex flex-col items-center -my-1">
      <div className="w-0.5 h-5 bg-slate-300" />
    </div>
  );
}

function FlowStep({
  num,
  icon,
  title,
  desc,
  color,
}: {
  num: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  color: 'navy' | 'steel' | 'accent';
}) {
  const colors = {
    navy: 'bg-navy-100 text-navy-700',
    steel: 'bg-steel-100 text-steel-700',
    accent: 'bg-accent-100 text-accent-700',
  };
  return (
    <div className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-100 hover:border-slate-200 transition-colors">
      <div className={`w-8 h-8 rounded-lg ${colors[color]} flex items-center justify-center text-xs font-bold flex-shrink-0`}>
        {num}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-1.5 mb-0.5">
          {icon}
          <p className="text-sm font-semibold text-slate-800">{title}</p>
        </div>
        <p className="text-xs text-slate-500">{desc}</p>
      </div>
    </div>
  );
}
