import {
  Factory,
  Cloud,
  Code2,
  Database,
  Server,
  Github,
  Target,
  Calendar,
  Building2,
  Layers,
  ArrowRight,
  FlaskConical,
  CheckCircle2,
  Rocket,
  Lightbulb,
} from 'lucide-react';

export default function ProjectOverview() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Hero */}
      <div className="card overflow-hidden border-0">
        <div className="bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-8 lg:p-12 text-white relative">
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-accent-500/10 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-64 h-64 rounded-full bg-navy-400/10 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-accent-500 flex items-center justify-center shadow-lg">
                <Factory className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-xs text-navy-300 uppercase tracking-widest">Roopam Steels</p>
                <p className="text-sm text-navy-200">15-Day Cloud Computing Internship Project</p>
              </div>
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold leading-tight max-w-2xl">
              Cloud Migration and Real-Time Inventory Tracking System
            </h1>
            <p className="text-navy-300 text-sm mt-3 max-w-2xl">
              Using Microsoft Azure
            </p>
          </div>
        </div>
      </div>

      {/* Key facts grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <FactCard icon={<Building2 className="h-5 w-5" />} label="Company" value="Roopam Steels" />
        <FactCard icon={<Cloud className="h-5 w-5" />} label="Domain" value="Cloud Computing" />
        <FactCard icon={<Server className="h-5 w-5" />} label="Platform" value="Microsoft Azure" />
        <FactCard icon={<Calendar className="h-5 w-5" />} label="Duration" value="15 Days Internship" />
        <FactCard icon={<Database className="h-5 w-5" />} label="Database" value="Azure SQL Database" />
        <FactCard icon={<Github className="h-5 w-5" />} label="Version Control" value="GitHub" />
      </div>

      {/* Objective */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 rounded-lg bg-accent-50 flex items-center justify-center">
            <Target className="h-5 w-5 text-accent-600" />
          </div>
          <h3 className="font-bold text-slate-900 text-lg">Project Objective</h3>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed italic border-l-4 border-l-accent-400 pl-4">
          &quot;To design and deploy a cloud-based inventory and production tracking system using
          Microsoft Azure, enabling centralized inventory visibility, real-time stock updates,
          and improved inventory management.&quot;
        </p>
      </div>

      {/* Technology Stack */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-9 h-9 rounded-lg bg-navy-50 flex items-center justify-center">
            <Code2 className="h-5 w-5 text-navy-600" />
          </div>
          <h3 className="font-bold text-slate-900 text-lg">Technology Stack</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { name: 'Python', icon: '🐍' },
            { name: 'Flask', icon: <FlaskConical className="h-5 w-5" /> },
            { name: 'HTML5', icon: '🌐' },
            { name: 'CSS3', icon: '🎨' },
            { name: 'JavaScript', icon: '⚡' },
            { name: 'Azure App Service', icon: <Server className="h-5 w-5" /> },
            { name: 'Azure SQL Database', icon: <Database className="h-5 w-5" /> },
            { name: 'GitHub', icon: <Github className="h-5 w-5" /> },
          ].map((tech) => (
            <div
              key={tech.name}
              className="flex flex-col items-center gap-2 p-4 rounded-lg border border-slate-100 hover:border-navy-200 hover:bg-slate-50 transition-all"
            >
              <div className="text-slate-600 text-xl flex items-center justify-center h-8">
                {typeof tech.icon === 'string' ? tech.icon : tech.icon}
              </div>
              <span className="text-xs font-semibold text-slate-700 text-center">{tech.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center">
            <Layers className="h-5 w-5 text-emerald-600" />
          </div>
          <h3 className="font-bold text-slate-900 text-lg">Implemented Features</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {[
            'User authentication with password hashing',
            'Role-based access: Admin, Staff, Guest',
            'Inventory management with CRUD operations',
            'Add stock with automatic quantity updates',
            'Subtract stock with negative-stock prevention',
            'Automatic transaction logging',
            'Real-time dashboard statistics',
            'Low-stock detection and alerts',
            'Transaction history with filters and search',
            'Inventory search, filter, and sorting',
            'Reports with charts and CSV export',
            'Cloud architecture and deployment readiness',
            'Responsive design for all devices',
            'Toast notifications and confirmation dialogs',
          ].map((feature) => (
            <div key={feature} className="flex items-center gap-2.5 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
              <span className="text-sm text-slate-700">{feature}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Architecture flow */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-9 h-9 rounded-lg bg-sky-50 flex items-center justify-center">
            <Cloud className="h-5 w-5 text-sky-600" />
          </div>
          <h3 className="font-bold text-slate-900 text-lg">Deployment Architecture</h3>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-1 justify-center">
          {['User', 'Web App', 'Flask', 'App Service', 'Azure SQL'].map((node, i, arr) => (
            <div key={node} className="flex items-center gap-2">
              <div className="px-4 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-semibold whitespace-nowrap">
                {node}
              </div>
              {i < arr.length - 1 && <ArrowRight className="h-4 w-4 text-slate-300 hidden sm:block" />}
              {i < arr.length - 1 && (
                <div className="sm:hidden flex justify-center w-full">
                  <div className="w-0.5 h-4 bg-slate-300" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Future enhancements */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center">
            <Lightbulb className="h-5 w-5 text-amber-500" />
          </div>
          <h3 className="font-bold text-slate-900 text-lg">Future Enhancements</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {[
            'IoT-based live inventory sensors',
            'Predictive inventory analytics',
            'Mobile application',
            'Multi-location inventory management',
            'Advanced Azure monitoring',
            'Automated email notifications',
            'Barcode/QR code integration',
            'Azure Machine Learning integration',
            'Power BI advanced reporting',
          ].map((item) => (
            <div key={item} className="flex items-center gap-2.5 p-2.5 rounded-lg bg-amber-50/50 border border-amber-100">
              <Rocket className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
              <span className="text-sm text-slate-600">{item}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400 mt-4">
          These enhancements are proposed for future development and are not implemented in this 15-day internship prototype.
        </p>
      </div>

      {/* Internship context */}
      <div className="card p-6 bg-navy-50 border-navy-100">
        <h3 className="font-bold text-navy-900 text-lg mb-3">Internship Context</h3>
        <p className="text-sm text-navy-700 leading-relaxed">
          This project was developed during a 15-day cloud computing internship at Roopam Steels.
          It demonstrates cloud migration concepts, real-time inventory tracking, and Microsoft Azure
          deployment readiness. The application is a cloud-based prototype — not a production
          enterprise system — and uses sample demo data for demonstration purposes.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          <span className="badge bg-navy-900 text-white">Cloud-based prototype</span>
          <span className="badge bg-white text-navy-700 border border-navy-200">Internship project</span>
          <span className="badge bg-white text-navy-700 border border-navy-200">Demonstration system</span>
          <span className="badge bg-white text-navy-700 border border-navy-200">Azure deployment-ready</span>
        </div>
      </div>
    </div>
  );
}

function FactCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="card p-4">
      <div className="w-9 h-9 rounded-lg bg-navy-50 flex items-center justify-center text-navy-600 mb-3">
        {icon}
      </div>
      <p className="text-xs text-slate-500 uppercase tracking-wide">{label}</p>
      <p className="text-sm font-bold text-slate-900 mt-0.5">{value}</p>
    </div>
  );
}
