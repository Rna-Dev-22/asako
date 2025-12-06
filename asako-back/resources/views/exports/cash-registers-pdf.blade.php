<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Caisses du Projet</title>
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
            margin-bottom: 30px;
        }
        .dashboard-item {
            text-align: center;
            padding: 15px;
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
            padding: 12px;
            text-align: left;
            border: 1px solid #ddd;
        }
        td {
            padding: 10px 12px;
            border: 1px solid #ddd;
        }
        tr:nth-child(even) {
            background-color: #f9f9f9;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Rapport des Caisses du Projet</h1>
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

    <h3>Liste des Caisses</h3>
    <table>
        <thead>
            <tr>
                <th>Nom de la Caisse</th>
                <th>Balance (Ar)</th>
            </tr>
        </thead>
        <tbody>
            @forelse($cashRegisters as $cashRegister)
            <tr>
                <td>{{ $cashRegister->name }}</td>
                <td>{{ number_format($cashRegister->total_profit, 0, ',', ' ') }}</td>
            </tr>
            @empty
            <tr>
                <td colspan="2" style="text-align: center;">Aucune caisse trouvée</td>
            </tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>