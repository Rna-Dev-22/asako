<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Mouvements de Caisse</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            color: #333;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #333;
            padding-bottom: 10px;
        }
        .dashboard {
            display: flex;
            justify-content: space-around;
            margin-bottom: 20px;
        }
        .dashboard-item {
            text-align: center;
            padding: 10px;
            border: 1px solid #ddd;
            flex: 1;
            margin: 0 5px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        th {
            background-color: #f0f0f0;
            padding: 8px;
            text-align: left;
            border: 1px solid #ddd;
        }
        td {
            padding: 6px 8px;
            border: 1px solid #ddd;
        }
        tr:nth-child(even) {
            background-color: #f9f9f9;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Rapport des Mouvements de Caisse</h1>
        <p>Date d'export: {{ date('d/m/Y H:i') }}</p>
    </div>

    <div class="dashboard">
        <div class="dashboard-item">
            <h4>Entrée Total</h4>
            <h3>{{ number_format($dashboard['total_inflow'], 0, ',', ' ') }} Ar</h3>
        </div>
        <div class="dashboard-item">
            <h4>Sortie Total</h4>
            <h3>{{ number_format($dashboard['total_outflow'], 0, ',', ' ') }} Ar</h3>
        </div>
        <div class="dashboard-item">
            <h4>Caisse Total</h4>
            <h3>{{ number_format($dashboard['total_profit'], 0, ',', ' ') }} Ar</h3>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th>Date</th>
                <th>Responsable</th>
                <th>Caisse</th>
                <th>Type</th>
                <th>Produit</th>
                <th>Fournisseur</th>
                <th>Qté</th>
                <th>P.U (Ar)</th>
                <th>Entrée (Ar)</th>
                <th>Sortie (Ar)</th>
            </tr>
        </thead>
        <tbody>
            @forelse($movements as $movement)
            <tr>
                <td>{{ \Carbon\Carbon::parse($movement->movement_date)->format('d/m/Y') }}</td>
                <td>{{ $movement->member_first_name }}</td>
                <td>{{ $movement->cash_register_name ?? 'Non renseigné' }}</td>
                <td>{{ $movement->cash_movement_type_name ?? 'Non renseigné' }}</td>
                <td>{{ $movement->product ?? 'Non renseigné' }}</td>
                <td>{{ $movement->supplier_name ?? 'Non renseigné' }}</td>
                <td>{{ $movement->quantity }}</td>
                <td>{{ number_format($movement->unit_price, 0, ',', ' ') }}</td>
                <td>{{ number_format($movement->total_inflow, 0, ',', ' ') }}</td>
                <td>{{ number_format($movement->total_outflow, 0, ',', ' ') }}</td>
            </tr>
            @empty
            <tr>
                <td colspan="10" style="text-align: center;">Aucun mouvement trouvé</td>
            </tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>