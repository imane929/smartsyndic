# Dashboard Details - SmartSyndic Application

This document provides detailed information about all dashboards in the SmartSyndic application.

---

## Total Number of Dashboards: 4 Main Dashboards + 3 Reusable Components + 1 Backend Controller

---

## 1. MAIN DASHBOARD PAGES

### 1.1 Dashboard.jsx (Generic Dashboard)

**File Path:** `frontend/src/pages/Dashboard.jsx`

**Description:** A generic dashboard component with basic financial overview.

**Components/Elements:**
- **Statistics Cards (3):**
  - Total Depenses (with icon and gradient background)
  - Total Recettes (with icon and gradient background)
  - Solde (with icon and gradient background)
  
- **Recent Transactions Table:**
  - Columns: Date, Type (Recette/Depense badge), Description, Montant
  - Color-coded badges:
    - Green for Recette (income)
    - Red for Depense (expense)

- **Navigation:** Uses Sidebar component for navigation
- **Styling:** Custom CSS with animations and hover effects
- **Status Indicators:** Color-coded badges

---

### 1.2 AdminDashboard.jsx (Administrator/President Dashboard)

**File Path:** `frontend/src/pages/AdminDashboard.jsx`

**Description:** Comprehensive admin dashboard for building administrators and presidents.

**Components/Elements:**

- **Alerts Section:**
  - Warning banner for unpaid charges
  - "Relancer" button to send payment reminders

- **KPI Cards (4):**
  - Recettes (Revenue) - with trend indicators
  - Depenses (Expenses) - with trend indicators
  - Solde Net (Net Balance) - with trend indicators
  - Impayés (Unpaid) - with trend indicators

- **Charts Section:**
  - Line Chart: "Recettes Mensuelles" (Monthly Revenue)
  - Pie Chart: "Depenses by Type" (Expenses by Category)

- **Activity Table:**
  - Columns: Proprietaire (Owner), Appartement (Apartment), Date, Montant (Amount), Statut (Status)
  - Shows recent payments

- **Key Indicators Section:**
  - Taux de recouvrement (Collection Rate) progress bar
  - Apartments count
  - Proprietaires (Owners) count

- **Quick Actions:**
  - Calculate charges button
  - New depense button
  - Export etat financier (Export Financial Statement) button

- **Export Functionality:**
  - Downloads XLSX/PDF files:
    - Charges report
    - Depenses report
    - Financial statement (etat)
    - Unpaid charges (impayes)

- **Loading State:**
  - Animated spinner
  - "Chargement de vos données..." (Loading your data...) message

---

### 1.3 TresorierDashboard.jsx (Treasurer Dashboard)

**File Path:** `frontend/src/pages/TresorierDashboard.jsx`

**Description:** Specialized dashboard for the building treasurer role.

**Components/Elements:**

- **KPI Cards (4):**
  - Total Recettes (Total Revenue)
  - Total Depenses (Total Expenses)
  - Solde Actuel (Current Balance)
  - Recouvrement (%)

- **Charts Section:**
  - Line Chart: "Recettes Mensuelles" (Monthly Revenue)
  - Pie Chart: "Depenses by Type" (Expenses by Category)

- **Activity Table:**
  - Recent activities with payment details

- **Financial Management Actions:**
  - Encaisser Paiement (Collect Payment) - New Recette
  - Enregistrer Facture (Record Invoice) - New Depense
  - État Financier (Financial Reports)

- **Info Card:**
  - "Trésorerie Sécurisée" (Secure Treasury) security tips section

---

### 1.4 OwnerDashboard.jsx (Property Owner Dashboard)

**File Path:** `frontend/src/pages/OwnerDashboard.jsx`

**Description:** Dashboard for individual property owners/residents.

**Components/Elements:**

- **Quick Actions:**
  - Reclamation (File Complaint)
  - Payer mes charges (Pay My Charges)

- **Welcome Section:**
  - Apartment details:
    - Apartment number
    - Floor number
    - Surface area
  - Payment status badge

- **Payment Card (Main):**
  - Current month amount
  - Payment status
  - Annual attendance progress bar

- **Monthly Status Grid:**
  - 12-month view showing paid/unpaid status
  - Visual indicators for each month

- **Balance Stats:**
  - Total regl? (Total Paid)
  - Solde restant (Remaining Balance/Arrears)

- **Annonces Section:**
  - Recent announcements
  - Category badges

- **Residence Finance Stats:**
  - Collected total
  - Depensed total

---

## 2. REUSABLE DASHBOARD COMPONENTS

### 2.1 KPICard.jsx

**File Path:** `frontend/src/components/Dashboard/KPICard.jsx`

**Description:** Reusable KPI (Key Performance Indicator) card component.

**Props/Features:**
- Icon with colored background (blue, emerald, red, amber, indigo)
- Trend indicator (up/down arrow with percentage)
- Value display with unit
- Subtitle text
- Hover animation effects

---

### 2.2 ChartSection.jsx

**File Path:** `frontend/src/components/Dashboard/ChartSection.jsx`

**Description:** Reusable chart component for financial visualizations.

**Charts Included:**
- **Line Chart:** "Flux des Recettes" (Revenue Flow)
  - Monthly revenue evolution
  - Uses Chart.js Line
  
- **Pie Chart:** "Répartition Dépenses" (Expense Distribution)
  - Expenses by category
  - Uses Chart.js Pie/Doughnut

**Features:**
- Tooltips on hover
- Legends
- Responsive design

---

### 2.3 ActivityTable.jsx

**File Path:** `frontend/src/components/Dashboard/ActivityTable.jsx`

**Description:** Reusable table component for displaying recent activities/transactions.

**Columns:**
- Proprietaire (Owner)
- Appartement (Apartment)
- Date
- Montant (Amount)
- Statut (Status)

**Features:**
- Avatar icons for owners
- Status badges ("Payé" with checkmark)
- "Voir tout" (View All) button

---

## 3. BACKEND DASHBOARD CONTROLLER

### 3.1 DashboardController.php

**File Path:** `backend/app/Http/Controllers/Api/DashboardController.php`

**Class Name:** `App\Http\Controllers\Api\DashboardController`

**API Endpoints:**

| Method | Function | Description |
|--------|----------|-------------|
| GET | `index(Request $request)` | Returns role-specific dashboard data |
| GET | `dashboardAdmin()` | Admin/President data |
| GET | `dashboardProprietaire()` | Owner data |
| GET | `dashboardTresorier()` | Treasurer data |
| GET | `etatFinancier()` | Financial statement |

**dashboardAdmin() Data Returns:**
- Total apartments/owners count
- Charges (total/year, unpaid count/amount)
- Recettes (total/year, monthly)
- Depenses (total/year, monthly)
- Taux de recouvrement (Collection Rate)
- Solde (Balance)
- Reclamations stats
- Monthly revenues chart data
- Expenses by type chart data

**dashboardProprietaire() Data Returns:**
- Apartments list
- Charges history (paid/unpaid)
- Total impayés (unpaid)
- Total payé (paid)
- Reclamations
- Building financial state

**dashboardTresorier() Data Returns:**
- Total recettes (revenue)
- Total depenses (expenses)
- Recent transactions

**etatFinancier() Data Returns:**
- Monthly breakdown of:
  - Recettes (Revenue)
  - Depenses (Expenses)
  - Impayés (Unpaid)

---

## 4. STYLESHEETS

### 4.1 Dashboard.css

**File Path:** `frontend/src/pages/Dashboard.css`

**Description:** CSS styles for the generic Dashboard component.

**Styles Defined:**
- Layout containers
- Statistics cards with hover effects
- Icons with gradients
- Transaction table styling
- Badge styles (depense/recette)
- Responsive breakpoints

---

## 5. ROUTING CONFIGURATION

The dashboards are dynamically rendered based on user role in `App.js`:

| Route | User Role | Component Rendered |
|-------|-----------|-------------------|
| `/dashboard` | admin | AdminDashboard |
| `/dashboard` | proprietaires | OwnerDashboard |
| `/dashboard` | tresorier | TresorierDashboard |

---

## SUMMARY TABLE

| # | File Path | Component Name | Type | Key Elements |
|---|---------|-------------|------|---------------|
| 1 | `frontend/src/pages/Dashboard.jsx` | Dashboard | Page | Stats cards, Transactions table |
| 2 | `frontend/src/pages/AdminDashboard.jsx` | AdminDashboard | Page | KPIs, Charts, Activity table, Alerts, Quick actions, Export |
| 3 | `frontend/src/pages/TresorierDashboard.jsx` | TresorierDashboard | Page | KPIs, Charts, Activities, Financial actions |
| 4 | `frontend/src/pages/OwnerDashboard.jsx` | OwnerDashboard | Page | Payment card, Monthly status grid, Annonces, Balance stats |
| 5 | `frontend/src/components/Dashboard/KPICard.jsx` | KPICard | Component | Icon, Value, Trend, Subtitle |
| 6 | `frontend/src/components/Dashboard/ChartSection.jsx` | ChartSection | Component | Line chart, Pie chart |
| 7 | `frontend/src/components/Dashboard/ActivityTable.jsx` | ActivityTable | Component | Table with activities |
| 8 | `frontend/src/pages/Dashboard.css` | Dashboard styles | Styles | CSS styling rules |
| 9 | `backend/app/Http/Controllers/Api/DashboardController.php` | DashboardController | Backend | API endpoints for dashboard data |

---

## USER ROLES AND DASHBOARD ACCESS

| Role | Dashboard | Access Level |
|------|-----------|--------------|
| Admin/President | AdminDashboard | Full access to all features |
| Tresorier | TresorierDashboard | Financial management |
| Proprietaire | OwnerDashboard | Personal apartment & payment info |
