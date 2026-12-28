using QuestPDF.Infrastructure;

namespace Data;

/* The made-up companies behind the homepage's invoice: Invoice.cs reads them, and the window does not show them. */

public record Item(string Name, string Details, int Quantity, decimal Price, string Icon)
{
    public decimal Amount => Quantity * Price;
}

public abstract class Invoice
{
    /* the homepage's own blues and greys (CustomPages.css), so the page belongs to the site around it */
    protected static readonly Color Brand = Color.FromHex("#1945AE");
    protected static readonly Color BrandDark = Color.FromHex("#0E2D6B");
    protected static readonly Color BrandLight = Color.FromHex("#EEF3F8");
    protected static readonly Color Ink = Color.FromHex("#142630");
    protected static readonly Color Muted = Color.FromHex("#5B6774");
    protected static readonly Color Line = Color.FromHex("#D9DEE3");

    protected static class Model
    {
        public const string Seller = "Nordvale Systems";
        public const string SellerAddress = "800 Foundry Street, Denver, CO 80216";
        public const string Number = "INV-2026-1047";
        public const string Customer = "Calder Freight Group";
        public const string CustomerAddress = "2400 Commerce Street\nSuite 600, Dallas, TX 75226";
        public const string PurchaseOrder = "88214";
        public const string PaymentTerms = "Net 30 days";
        public const string PaymentLink = "https://example.com/pay";
        public const decimal TaxRate = 0.0825m;
        public static readonly DateTime Issued = new(2026, 12, 14);
        public static readonly DateTime Due = Issued.AddDays(30);

        public static readonly Item[] Items =
        [
            new("48-port access switch", "SW-4810, 10 GbE uplinks", 6, 2450.00m, "ethernet.svg"),
            new("Next-gen firewall", "FW-620, high availability", 2, 5980.00m, "shield.svg"),
            new("Wi-Fi 7 access point", "AP-770, ceiling mount", 24, 640.00m, "wifi.svg"),
            new("Rack UPS, 3000 VA", "UP-3000, network card", 2, 1890.00m, "battery.svg")
        ];

        public static decimal Subtotal => Items.Sum(x => x.Amount);
        public static decimal Tax => Math.Round(Subtotal * TaxRate, 2);
        public static string Total => $"{Subtotal + Tax:C}";
    }
}
