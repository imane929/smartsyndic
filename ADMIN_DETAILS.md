# SmartSyndic - Admin Dashboard - Detailed Specification

## Overview
This document describes all pages accessible from the Admin sidebar, including functionality, filters, buttons, and expected behavior.

---

## SIDEBAR NAVIGATION

| Icon | Label | Route | Role Access |
|------|-------|-------|-------------|
| dashboard | Tableau de bord | `/dashboard` | Admin, Tresorier, Proprietaire |
| mail | Messages | `/messages` | All |
| payments | Charges | `/charges` | Admin, Tresorier |
| receipt_long | Dépenses | `/depenses` | Admin, Tresorier |
| account_balance | Recettes | `/recettes` | Admin, Tresorier |
| analytics | État Financier | `/etat-financier` | Admin, Tresorier |
| campaign | Annonces | `/annonces` | Admin |
| warning | Réclamations | `/reclamations` | Admin |
| person_add | Demandes | `/access-requests` | Admin |
| settings | Paramètres | `/parametres` | Admin |

---

## PAGE DETAILS

---

### 1. DASHBOARD (Tableau de bord)
**Route:** `/dashboard`

**Purpose:** Central overview of the syndicate's financial health and activity.

#### Content Sections:

**1.1 Welcome Banner**
- Displays: "Solde Total" = Recettes - Dépenses of current year
- Shows amount in DH with color coding (green if positive, red if negative)
- Background: Gradient from slate to emerald

**1.2 Stats Cards (4 columns on desktop, 2 on tablet, 1 on mobile)**

| Card | Shows | Icon |
|------|-------|------|
| Taux de recouvrement | Percentage + progress bar | insights |
| Charges impayées | Amount + count of charges | credit_card_off |
| Réclamations | Count of open claims | warning |
| Encaissé {year} | Total received this year | payments |

**1.3 Charts Section**

- **Bar Chart (left, 2/3 width):** Recettes mensuelles
  - 12 bars representing Jan-Dec
  - Hover shows exact amount
  - Current month highlighted

- **Donut Chart (right, 1/3 width):** Répartition des dépenses
  - 5 segments: Personnel, Entretien, Services, Administratif, Exceptionnel
  - Legend below with percentages
  - Center shows total amount

**1.4 Recent Activity**
- Shows last 5 recent payments/actions
- Each item: User avatar, name, action, apartment, amount, date

**1.5 Quick Actions (right sidebar)**
- "Calculer charges" → navigates to /charges
- "Nouvelle dépense" → navigates to /depenses
- "Publier annonce" → navigates to /annonces

**1.6 Export Section (NEW)**
- 4 buttons:
  - "Charges (Excel)" → downloads charges CSV
  - "Charges (PDF)" → downloads charges PDF
  - "Dépenses (Excel)" → downloads expenses CSV
  - "État Financier" → downloads financial summary

**1.7 Budget vs Réel Comparison (NEW)**
- Shows 5 categories with budget vs actual
- Progress bars: Green if under budget, Red if over budget
- Click "Détails" → navigates to /etat-financier

---

### 2. CHARGES
**Route:** `/charges`
**Purpose:** Generate and manage monthly charges for all apartments.

#### Stats Bar:
- Total: Sum of all charges
- Payé: Sum of paid charges
- Impayé: Sum of unpaid charges
- Taux: Percentage collected

#### Filter Bar:
| Filter | Type | Options |
|--------|------|---------|
| Recherche | Text input | Search by owner name or apartment number |
| Statut | Dropdown | Tous, Payé, Non payé |
| Mois | Dropdown | Tous, Janvier-Décembre |
| Année | Dropdown | Current year ± 2 |
| Propriétaire | Dropdown | All owners |

#### Table Columns:
| Column | Description |
|--------|-------------|
| Appartement | Apartment number |
| Propriétaire | Owner full name |
| Mois | Month name |
| Année | Year |
| Montant | Amount in DH |
| Statut | Badge (green=Payé, red=Non payé) |
| Actions | 3-dot menu |

#### Action Buttons:
1. **"Générer charges"** - Opens modal
   - Select month and year
   - Enter fixed amount (from parametres)
   - Option to generate for whole year
   - Click "Générer" → Creates charges for all apartments

2. **"Voir impayés"** - Opens modal showing unpaid charges
   - List of all unpaid charges
   - "Payer" button per charge
   - "Exporter la liste" → CSV download

3. **"Exporter"** - Dropdown: Excel, PDF

#### Modals:

**Generate Modal:**
- Fields: Mois, Année, Montant (pre-filled from parametres), Générer pour toute l'année checkbox
- Actions: Générer, Annuler

**Pay Modal:**
- Fields: Mode paiement (Virement/Espèces/Chèque), Référence, Date
- Actions: Confirmer le paiement, Annuler

**Impayés Modal:**
- Shows list of unpaid charges
- Per row: Appartement, Owner, Month, Amount, [Payer button]

---

### 3. DÉPENSES
**Route:** `/depenses`
**Purpose:** Record and categorize all building expenses.

#### Stats Bar:
- Total this month
- Total this year
- Breakdown by category (5 items)

#### Filter Bar:
| Filter | Type | Options |
|--------|------|---------|
| Recherche | Text input | Search by description |
| Catégorie | Dropdown | Personnel, Entretien, Services, Administratif, Exceptionnel |
| Mois | Dropdown | Tous, Janvier-Décembre |
| Année | Dropdown | Current year ± 2 |

#### Table Columns:
| Column | Description |
|--------|-------------|
| Date | Creation date |
| Description | Expense description |
| Catégorie | Category name with color badge |
| Montant | Amount in DH |
| Justificatif | Icon (paperclip) if file attached, click to view |
| Actions | Edit, Delete icons |

#### Action Buttons:
1. **"+ Nouvelle dépense"** - Opens form modal

2. **"Exporter"** - Downloads CSV

#### Form Fields:
- Description (required, text)
- Catégorie (required, dropdown)
- Montant (required, number)
- Mois (required, dropdown)
- Année (required, dropdown)
- Justificatif (optional, file upload - PDF/image max 5MB)

---

### 4. RECETTES
**Route:** `/recettes`
**Purpose:** Record and track all payments received from owners.

#### Stats Bar:
- Total this month
- Total this year

#### Filter Bar:
| Filter | Type | Options |
|--------|------|---------|
| Recherche | Text input | Search by reference |
| Mode paiement | Dropdown | Tous, Virement, Espèces, Chèque |
| Date | Date range picker | From - To |

#### Table Columns:
| Column | Description |
|--------|-------------|
| Date | Payment date |
| Référence | Payment reference |
| Propriétaire | Owner full name + apartment |
| Montant | Amount in DH |
| Mode | Payment method badge |
| Actions | View details |

#### Action Buttons:
1. **"+ Nouveau paiement"** - Opens form modal
2. **"Exporter"** - Downloads CSV

#### Form Fields:
- Propriétaire (required, searchable dropdown)
- Montant (required, number)
- Mode paiement (required, dropdown)
- Référence (optional, text)
- Date paiement (required, date picker)
- Charge(s) à payer (optional, multi-select of unpaid charges for that owner)
- Note (optional, textarea)

---

### 5. ÉTAT FINANCIER
**Route:** `/etat-financier`
**Purpose:** Comprehensive financial reporting and budget analysis.

#### Year Selector:
- Dropdown at top with years (current ± 2)
- Default: Current year

#### Summary Cards:
| Card | Description |
|------|-------------|
| Total Recettes | Sum of all payments for selected year |
| Total Dépenses | Sum of all expenses for selected year |
| Solde | Recettes - Dépenses (green if positive, red if negative) |

#### Recettes Section:
- **Monthly Breakdown Table:** Month | Montant | % of Total
- **Pie Chart:** Distribution by month

#### Dépenses Section:
- **By Category Table:** Catégorie | Budget | Réel | Écart | %
- **Pie Chart:** Distribution by category
- **Categories:** Personnel, Entretien, Services, Administratif, Exceptionnel

#### Budget vs Réel Table:
| Category | Budget (DH) | Réel (DH) | Écart | Status |
|----------|-------------|-----------|-------|--------|
| Personnel | X | Y | X-Y | Under/Over |
| Entretien | X | Y | X-Y | Under/Over |
| ... | ... | ... | ... | ... |

#### Export:
- **"Exporter PDF"** button → Downloads complete annual report

---

### 6. ANNONCES
**Route:** `/annonces`
**Purpose:** Publish and manage announcements for residents.

#### Filter Bar:
| Filter | Type | Options |
|--------|------|---------|
| Recherche | Text input | Search by title |
| Catégorie | Dropdown | Tous, Information, Urgent, Social, Financier |

#### Display:
- Card-based layout (3 columns on desktop)
- Each card shows:
  - Category badge (colored)
  - Title
  - Content preview (truncated)
  - Date posted
  - Author

#### Action Buttons:
1. **"+ Nouvelle annonce"** - Opens form modal

2. Per card: Edit icon, Delete icon

#### Form Fields:
- Titre (required, text, max 200 chars)
- Catégorie (required, dropdown: Information/Urgent/Social/Financier)
- Contenu (required, textarea)
- Date publication (auto: now, can change)

---

### 7. RÉCLAMATIONS
**Route:** `/reclamations`
**Purpose:** Handle and track owner complaints/requests.

#### Stats Bar:
| Status | Count |
|--------|-------|
| Total | All claims |
| Ouvert | New claims |
| En cours | Being handled |
| Résolu | Fixed |
| Fermé | Closed |

#### Filter Bar:
| Filter | Type | Options |
|--------|------|---------|
| Recherche | Text input | Search by title or owner |
| Statut | Dropdown | Tous, Ouvert, En cours, Résolu, Fermé |

#### Table Columns:
| Column | Description |
|--------|-------------|
| Date | Submission date |
| Propriétaire | Owner name + apartment |
| Titre | Claim title |
| Statut | Badge with status |
| Actions | View details |

#### Actions:
- Click row → Opens detail modal
- In modal:
  - View full description
  - Change status (dropdown)
  - Add comment (textarea + button)
  - Close/Reopen button
  - Delete button

#### Status Workflow:
```
Ouvert → En cours → Résolu → Fermé
   ↑_________________________|
   (can reopen)
```

---

### 8. DEMANDES D'ACCÈS
**Route:** `/access-requests`
**Purpose:** Approve/reject owner registration requests.

#### Display:
- List of pending requests
- Each item shows:
  - Avatar (initials)
  - Full name
  - Email
  - Apartment(s) requested
  - Request date

#### Actions per Request:
1. **"Approuver"** button
   - Sends activation email to owner
   - Owner sets password via link
   - Account becomes active

2. **"Rejeter"** button
   - Opens reason textarea modal
   - Confirms rejection
   - Request deleted

---

### 9. MESSAGES
**Route:** `/messages`
**Purpose:** Internal messaging between admin and owners.

#### Layout:
- **Left panel (30%):** Conversation list
  - Each conversation shows:
    - Owner name
    - Last message preview (truncated)
    - Unread count badge (red)
    - Timestamp

- **Right panel (70%):** Message thread
  - Messages displayed as chat bubbles
  - Owner messages: left-aligned
  - Admin messages: right-aligned
  - Timestamps shown

#### Actions:
- Click conversation → Opens thread
- Type message in input box
- Click send (or Enter) → Sends message
- Attachment button → Upload file (image/PDF)

#### Features:
- Real-time updates (polling every 30s)
- Unread counter in header notification badge
- File attachments support

---

### 10. PARAMÈTRES
**Route:** `/parametres`
**Purpose:** System configuration and management.

#### Tabs:

**Tab 1: Général**
- Nom de la résidence (text)
- Adresse (textarea)
- Logo upload (image)

**Tab 2: Cotisation**
- Montant mensuel (number) - default charge amount
- Mode de génération (dropdown: Manuelle, Automatique le 1er du mois)

**Tab 3: Budget**
- Table with editable rows:
  | Catégorie | Année | Budget |
  |-----------|-------|--------|
  | Personnel | 2026 | [input] |
  | Entretien | 2026 | [input] |
  | Services | 2026 | [input] |
  | Administratif | 2026 | [input] |
  | Exceptionnel | 2026 | [input] |
- "Ajouter une année" button
- Save button per row

**Tab 4: Notifications**
- Email notifications (checkbox: new claim, new message, payment received)
- SMS notifications (checkbox: ...)

**Tab 5: Comptes**
- List of admin/tresorier accounts
- "Ajouter un utilisateur" button
- Edit/Delete per user

---

## ADDITIONAL NOTES

### CDC Requirements Coverage

| CDC Requirement | Implementation Status |
|-----------------|----------------------|
| Module Authentification | ✅ Login, Roles, Logout |
| Gestion Charges | ✅ Generate, Track, Pay |
| Gestion Dépenses | ✅ Add, Categorize, Justificatifs |
| Communication | ✅ Annonces, Messages |
| Réclamations | ✅ Submit, Track, Resolve |
| Tableaux de Bord | ✅ Dashboard, Stats, Charts |
| Export PDF/Excel | ✅ CSV export (PDF needs enhancement) |
| Budget vs Réel | ✅ Implemented |
| Notifications Badge | ✅ Implemented |

### Potential Enhancements (For Future)

1. **Auto-generation of charges** - Currently manual, CDC mentions automatic on 1st of month
2. **True PDF generation** - Currently exports CSV, need PDF library (barryvdh/laravel-dompdf)
3. **Real-time messaging** - Currently polling, could use WebSockets
4. **Email notifications** - Backend support needed
5. **SMS notifications** - Integration with provider needed
6. **Mobile app** - CDC mentions as future evolution

---

*Document Version: 1.0*
*Generated: Based on CDC.md and current implementation*