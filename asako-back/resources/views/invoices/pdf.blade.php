<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Facture {{ $invoice->reference }}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 11px;
            color: black;
            line-height: 1.4;
            padding: 30px; 
        }
        .main-grid {
            width: 100%;
            border-collapse: collapse;
        }
        
        .main-grid td {
            vertical-align: top;
            padding: 0;
        }
        
        .column-left {
            width: 50%;
        }
        
        .column-right {
            width: 50%;
            text-align: right;
        }
        
        .company-logo {
            font-size: 14px; 
            font-weight: bold;
            color: dimgray;
            margin-bottom: 5px;
            display: inline-block;
        }
        
        .logo-img {
            max-width: 50px;
            height: auto;
            vertical-align: middle;
            margin-right: 5px;
        }

        .company-info {
            font-size: 11px;
            line-height: 1.5;
            color: black;
        }
        
        .company-info p {
            margin: 0;
        }
        
        .client-ref-box {
            font-size: 11px;
            line-height: 1.5;
            color: black;
            text-align: right;
            margin-top: 50px; 
        }

        .invoice-date {
            font-size: 11px;
            line-height: 1.5;
        }

        .invoice-title {
            text-align: center;
            font-size: 14px;
            font-weight: bold;
            margin: 20px 0;
        }

        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin: 10px 0 20px 0;
        }
        
        .items-table th, 
        .items-table td {
            border: 1px solid black; 
            padding: 5px 8px;
            font-size: 11px;
        }

        .items-table th {
            background: white; 
            color: black; 
            text-align: left;
            font-weight: bold;
            text-transform: uppercase;
        }
        
        .items-table td {
            vertical-align: top;
        }
        
        .items-table th.center,
        .items-table td.center {
            text-align: center;
        }
        
        .items-table th.right,
        .items-table td.right {
            text-align: right;
        }
        
        .items-table .total-row td {
            background: lightgray; 
            font-weight: bold;
            font-size: 11px;
        }
        
        .items-table .col-unit { width: 10%; }
        .items-table .col-pu { width: 15%; }
        .items-table .col-total { width: 20%; }


        .payment-summary-text {
            margin-top: 30px;
            font-size: 12px;
            line-height: 1.8;
            font-weight: bold;
        }
        
        .remaining-amount {
            color: black; 
        }

        .signature-section {
            margin-top: 50px;
            text-align: right;
            clear: both; 
        }
        
        .signature-box {
            display: inline-block;
            text-align: center;
            width: 250px;
            line-height: 1.5;
        }
        
        .signature-image {
            height: 60px; 
            margin-bottom: 5px;
            display: block;
        }
        
        .signature-name {
            font-weight: bold;
            font-size: 11px;
        }
        
        .signature-title {
            font-size: 10px;
            color: black;
        }
    </style>
</head>
<body>

    <table class="main-grid">
        <tr>
            <td class="column-left">
                <div class="company-logo">
                    Rna <span style="font-weight: normal;">dev</span>
                </div>
                <div class="company-info">
                    <p><strong>NIF:</strong> 5018466746</p>
                    <p><strong>STAT:</strong> 62011 11 2024 0 10294</p>
                    <p><strong>RCS:</strong> 2024B00285</p>
                    <p>Ambatomainty, Antananarivo</p>
                    <p>00 261 34 61 112 63</p>
                    <p>contact@rna-dev.mg</p>
                </div>
            </td>
            
            <td class="column-right">
                <div class="invoice-date">
                    <p>Antananarivo,</p>
                    <p>Le {{ \Carbon\Carbon::parse($invoice->date)->locale('fr')->isoFormat('DD MMMM YYYY') }}</p>
                </div>
                
                <div class="client-ref-box">
                    <p>{{ $invoice->client_name ?? 'RAKOTONAHARY Holiarisoa' }}</p>
                    @if($invoice->client && $invoice->client->telephone)
                    <p>{{ $invoice->client->telephone }}</p>
                    @else
                    <p>00 261 34 60 538 00</p>
                    @endif
                </div>
            </td>
        </tr>
    </table>

    <div class="invoice-title">
        Facture N°{{ $invoice->reference }}
    </div>

    <table class="items-table">
        <thead>
            <tr>
                <th>DÉSIGNATION</th>
                <th class="center col-unit">UNITÉ</th>
                <th class="right col-pu">PU</th>
                <th class="right col-total">PRIX TOTAL (Ar)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>{{ $invoice->notes ?? 'Application Mitatira ( 1ere tranche )' }}</td>
                <td class="center col-unit">1</td>
                <td class="right col-pu">{{ number_format($invoice->total_amount, 0, ',', ' ') }}</td>
                <td class="right col-total">{{ number_format($invoice->total_amount, 0, ',', ' ') }}</td>
            </tr>
            <tr class="total-row">
                <td colspan="3" style="text-align: right;">TOTAL</td>
                <td class="right col-total"><strong>{{ number_format($invoice->total_amount, 0, ',', ' ') }}</strong></td>
            </tr>
        </tbody>
    </table>

    <div class="payment-summary-text">
        <p>Montant payé : {{ number_format($invoice->paid_amount, 0, ',', ' ') }} ar</p>
        <p class="remaining-amount">Reste à payer : {{ number_format($invoice->remaining_amount, 0, ',', ' ') }} ar</p>
    </div>

    <div class="signature-section">
        <div class="signature-box">
            <div class="signature-image">
            </div>
            
            <div class="signature-name">RAMIANDRISOA Rindra Ny Aina</div>
            <div class="signature-title">Gérant de Rna Dev</div>
        </div>
    </div>
</body>
</html>
