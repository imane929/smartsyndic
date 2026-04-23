<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Charge;
use App\Models\Depense;
use App\Models\Paiement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class ExportController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('auth:sanctum'),
        ];
    }

    public function exportCharges(Request $request)
    {
        $annee = $request->get('annee', date('Y'));
        
        $charges = Charge::with(['appartement', 'appartement.proprietaires'])
            ->where('annee', $annee)
            ->orderBy('mois')
            ->orderBy('appartement_id')
            ->get();
        
        $data = [['Mois', 'Appartement', 'Propriétaire', 'Montant', 'Statut']];
        
        foreach ($charges as $charge) {
            $proprietaire = $charge->appartement->proprietaires->first();
            $data[] = [
                $charge->mois,
                $charge->appartment?->numero ?? 'N/A',
                $proprietaire ? $proprietaire->nom . ' ' . $proprietaire->prenom : 'N/A',
                $charge->montant,
                $charge->statut === 'paye' ? 'Payé' : 'Non payé'
            ];
        }
        
        return $this->generateExcel($data, 'charges_' . $annee);
    }

    public function exportChargesPDF(Request $request)
    {
        $annee = $request->get('annee', date('Y'));
        
        $charges = Charge::with(['appartement', 'appartement.proprietaires'])
            ->where('annee', $annee)
            ->orderBy('mois')
            ->orderBy('appartement_id')
            ->get();
        
        $html = $this->generateChargesPDFHTML($charges, $annee);
        
        return response()->json([
            'success' => true,
            'message' => 'Génération PDF en backend requise',
            'note' => 'Pour implémenter完全PDF, installer: composer require barryvdh/laravel-dompdf'
        ]);
    }

    public function exportDepenses(Request $request)
    {
        $annee = $request->get('annee', date('Y'));
        
        $depenses = Depense::with('categorieDepense')
            ->where('annee', $annee)
            ->orderBy('mois')
            ->get();
        
        $data = [['Mois', 'Description', 'Catégorie', 'Montant', 'Justificatif']];
        
        foreach ($depenses as $depense) {
            $data[] = [
                $depense->mois,
                $depense->description,
                $depense->categorie,
                $depense->montant,
                $depense->justificatif ? 'Oui' : 'Non'
            ];
        }
        
        return $this->generateExcel($data, 'depenses_' . $annee);
    }

    public function exportRecettes(Request $request)
    {
        $annee = $request->get('annee', date('Y'));
        
        $paiements = Paiement::with(['charge', 'charge.appartement'])
            ->whereYear('date_paiement', $annee)
            ->orderBy('date_paiement')
            ->get();
        
        $data = [['Date', 'Référence', 'Montant', 'Mode', 'Appartement']];
        
        foreach ($paiements as $paiement) {
            $data[] = [
                date('d/m/Y', strtotime($paiement->date_paiement)),
                $paiement->reference,
                $paiement->montant,
                $paiement->mode_paiement,
                $paiement->charge?->appartement?->numero ?? 'N/A'
            ];
        }
        
        return $this->generateExcel($data, 'recettes_' . $annee);
    }

    public function exportEtatFinancier(Request $request)
    {
        $annee = $request->get('annee', date('Y'));
        
        $recettes = Paiement::whereYear('date_paiement', $annee)->sum('montant');
        $depenses = Depense::where('annee', $annee)->sum('montant');
        $solde = $recettes - $depenses;
        
        $depensesParCategorie = Depense::select('categorie', DB::raw('SUM(montant) as total'))
            ->where('annee', $annee)
            ->groupBy('categorie')
            ->get();
        
        $data = [
            ['État Financier - Année ' . $annee],
            [''],
            ['Récapitulatif'],
            ['Total Recettes', $recettes . ' DH'],
            ['Total Dépenses', $depenses . ' DH'],
            ['Solde', $solde . ' DH'],
            [''],
            ['Dépenses par Catégorie']
        ];
        
        foreach ($depensesParCategorie as $cat) {
            $data[] = [ucfirst($cat->categorie), $cat->total . ' DH'];
        }
        
        return $this->generateExcel($data, 'etat_financier_' . $annee);
    }

    public function exportImpayes()
    {
        $charges = Charge::with(['appartement', 'appartement.proprietaires'])
            ->where('statut', 'non_paye')
            ->orderBy('annee', 'desc')
            ->orderBy('mois')
            ->get();
        
        $data = [['Mois', 'Année', 'Appartement', 'Propriétaire', 'Montant', 'Statut']];
        
        foreach ($charges as $charge) {
            $proprietaire = $charge->appartement->proprietaires->first();
            $data[] = [
                $charge->mois,
                $charge->annee,
                $charge->appartment?->numero ?? 'N/A',
                $proprietaire ? $proprietaire->nom . ' ' . $proprietaire->prenom : 'N/A',
                $charge->montant,
                'Impayé'
            ];
        }
        
        return $this->generateExcel($data, 'cahier_impayes');
    }

    private function generateExcel($data, $filename)
    {
        $csv = '';
        foreach ($data as $row) {
            $csv .= implode(';', $row) . "\n";
        }
        
        $headers = [
            'Content-Type' => 'text/csv; charset=utf-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}.csv\"",
        ];
        
        return response($csv, 200, $headers);
    }

    private function generateChargesPDFHTML($charges, $annee)
    {
        $total = $charges->sum('montant');
        $paye = $charges->where('statut', 'paye')->sum('montant');
        $impaye = $charges->where('statut', 'non_paye')->sum('montant');
        
        $html = "
        <html>
        <head>
            <meta charset='UTF-8'>
            <title>État des Charges - {$annee}</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                h1 { color: #1e3a5f; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #1e3a5f; color: white; }
                .summary { background: #f5f5f5; padding: 15px; margin: 20px 0; border-radius: 5px; }
            </style>
        </head>
        <body>
            <h1>État des Charges - Année {$annee}</h1>
            <div class='summary'>
                <p><strong>Total:</strong> " . number_format($total, 2) . " DH</p>
                <p><strong>Payé:</strong> " . number_format($paye, 2) . " DH</p>
                <p><strong>Impayé:</strong> " . number_format($impaye, 2) . " DH</p>
            </div>
            <table>
                <tr>
                    <th>Mois</th>
                    <th>Appartement</th>
                    <th>Montant</th>
                    <th>Statut</th>
                </tr>
        ";
        
        foreach ($charges as $charge) {
            $html .= "
                <tr>
                    <td>{$charge->mois}</td>
                    <td>{$charge->appartement?->numero}</td>
                    <td>" . number_format($charge->montant, 2) . " DH</td>
                    <td>{$charge->statut}</td>
                </tr>
            ";
        }
        
        $html .= "</table></body></html>";
        
        return $html;
    }
}