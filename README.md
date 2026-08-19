# Cloud Migration and Real-Time Inventory Tracking System for Roopam Steels Using Microsoft Azure

## Short Title
Cloud-Based Inventory Management System for Roopam Steels

## Project Description
A cloud-based inventory management prototype developed during a 15-day cloud computing internship at Roopam Steels. The system demonstrates real-time inventory tracking, role-based access control, and Microsoft Azure deployment readiness.

## Objective
To design and deploy a cloud-based inventory and production tracking system using Microsoft Azure, enabling centralized inventory visibility, real-time stock updates, and improved inventory management.

## Internship Context
- **Duration:** 15-day internship
- **Company:** Roopam Steels
- **Domain:** Cloud Computing
- **Platform:** Microsoft Azure

## Features
- User authentication with password hashing (SHA-256)
- Role-based access control: Admin, Staff, Guest
- Inventory management with full CRUD operations
- Add stock with automatic quantity updates
- Subtract stock with negative-stock prevention
- Automatic transaction logging with audit trail
- Real-time dashboard statistics (dynamically calculated)
- Low-stock detection and alerts
- Transaction history with filters and search
- Inventory search, filter, and sorting
- Reports with charts and CSV export
- Cloud architecture and deployment readiness page
- Responsive design for desktop, tablet, and mobile
- Toast notifications and confirmation dialogs

## Technology Stack
| Layer | Technology |
|-------|-----------|
| Frontend | React, TypeScript, Tailwind CSS, Lucide Icons |
| Backend (conceptual) | Python, Flask |
| Database | Supabase (PostgreSQL) / Azure SQL Database ready |
| Hosting | Azure App Service ready |
| Version Control | GitHub |

## Architecture
```
USER / BROWSER
       |
       | HTTPS
       v
FRONTEND WEB APPLICATION
       |
       v
PYTHON / FLASK BACKEND
       |
       v
AZURE APP SERVICE
       |
       | Database Connection
       v
AZURE SQL DATABASE
```

## Database Design
### Tables
1. **app_users** — User profiles with roles, departments, status
2. **inventory** — Steel materials with quantities, minimum stock, locations
3. **transactions** — Immutable audit log of all stock operations
4. **locations** — Warehouse/storage locations

### Status Logic
- `quantity <= 0` → Out of Stock
- `quantity <= minimum_stock` → Low Stock
- Otherwise → Available

## Local Setup
1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables (see `.env.example`)
4. Run the development server: `npm run dev`
5. Build for production: `npm run build`

## Azure Deployment Instructions
1. Create an Azure Resource Group
2. Create an Azure App Service Plan
3. Create an Azure App Service (Linux, Python runtime)
4. Create an Azure SQL Database
5. Configure environment variables in App Service settings:
   - `DATABASE_URL` — Azure SQL connection string
   - `SECRET_KEY` — Flask session secret
   - `FLASK_ENV` — `production`
6. Deploy the Flask application (via GitHub Actions or ZIP deploy)
7. Verify database connection
8. Open the application URL

## Environment Variables
See `.env.example` for all supported variables. Never commit real secrets.

## Demo Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo.com | admin123 |
| Staff | staff@demo.com | staff123 |
| Guest | guest@demo.com | guest123 |

> These credentials are for demonstration only. Do not use in production.

## Security
Basic application-level security controls implemented:
- Password hashing (SHA-256)
- Session-based authentication
- Role-based authorization
- Input validation
- Parameterized queries
- No plaintext password storage
- No hard-coded secrets

This is NOT enterprise-grade security. It is appropriate for a student cloud project demonstration.

## Future Enhancements
- IoT-based live inventory sensors
- Predictive inventory analytics
- Mobile application
- Multi-location inventory management
- Advanced Azure monitoring
- Automated email notifications
- Barcode/QR code integration
- Azure Machine Learning integration
- Power BI advanced reporting

## Screenshots
Add screenshots of the dashboard, inventory, transactions, and cloud architecture pages here.

## License
This is an academic internship project for Roopam Steels. All inventory data is sample/demo data.
