const TEMPLATES = [
    {
        category: "Finance",
        items: [
            {
                name: "Compound Interest",
                description: "Future value of an investment with compound interest",
                inputs: [
                    { label: "Principal", variable: "principal" },
                    { label: "Annual Rate (%)", variable: "rate" },
                    { label: "Years", variable: "years" },
                    { label: "Compounds per Year", variable: "n" }
                ],
                formula: "principal * Math.pow(1 + rate / 100 / n, n * years)",
                resultLabel: "Future Value"
            },
            {
                name: "Simple Interest",
                description: "Interest earned on principal only",
                inputs: [
                    { label: "Principal", variable: "principal" },
                    { label: "Annual Rate (%)", variable: "rate" },
                    { label: "Years", variable: "years" }
                ],
                formula: "principal * rate / 100 * years",
                resultLabel: "Interest Earned"
            },
            {
                name: "Inflation Adjusted Value",
                description: "What your money will be worth after inflation",
                inputs: [
                    { label: "Current Amount", variable: "amount" },
                    { label: "Inflation Rate (%)", variable: "inflation" },
                    { label: "Years", variable: "years" }
                ],
                formula: "amount / Math.pow(1 + inflation / 100, years)",
                resultLabel: "Real Value"
            },
            {
                name: "Rule of 72",
                description: "Years to double your investment",
                inputs: [
                    { label: "Annual Return (%)", variable: "rate" }
                ],
                formula: "72 / rate",
                resultLabel: "Years to Double"
            },
            {
                name: "Tax After Income",
                description: "Net income after flat tax rate",
                inputs: [
                    { label: "Gross Income", variable: "gross" },
                    { label: "Tax Rate (%)", variable: "tax" }
                ],
                formula: "gross * (1 - tax / 100)",
                resultLabel: "Net Income"
            },
            {
                name: "Currency Conversion",
                description: "Convert between currencies",
                inputs: [
                    { label: "Amount", variable: "amount" },
                    { label: "Exchange Rate", variable: "rate" }
                ],
                formula: "amount * rate",
                resultLabel: "Converted Amount"
            }
        ]
    },
    {
        category: "Real Estate",
        items: [
            {
                name: "Monthly Mortgage Payment",
                description: "Fixed-rate monthly mortgage payment (P&I)",
                inputs: [
                    { label: "Loan Amount", variable: "loan" },
                    { label: "Annual Interest Rate (%)", variable: "rate" },
                    { label: "Loan Term (years)", variable: "years" }
                ],
                formula: "loan * (rate / 100 / 12) * Math.pow(1 + rate / 100 / 12, years * 12) / (Math.pow(1 + rate / 100 / 12, years * 12) - 1)",
                resultLabel: "Monthly Payment"
            },
            {
                name: "Total Mortgage Cost",
                description: "Total amount paid over the life of the loan",
                inputs: [
                    { label: "Loan Amount", variable: "loan" },
                    { label: "Annual Interest Rate (%)", variable: "rate" },
                    { label: "Loan Term (years)", variable: "years" }
                ],
                formula: "(loan * (rate / 100 / 12) * Math.pow(1 + rate / 100 / 12, years * 12) / (Math.pow(1 + rate / 100 / 12, years * 12) - 1)) * years * 12",
                resultLabel: "Total Paid"
            },
            {
                name: "Down Payment",
                description: "Required down payment amount",
                inputs: [
                    { label: "Property Price", variable: "price" },
                    { label: "Down Payment (%)", variable: "percent" }
                ],
                formula: "price * percent / 100",
                resultLabel: "Down Payment"
            },
            {
                name: "Rental Yield",
                description: "Annual rental yield as a percentage",
                inputs: [
                    { label: "Monthly Rent", variable: "rent" },
                    { label: "Property Value", variable: "value" }
                ],
                formula: "(rent * 12 / value) * 100",
                resultLabel: "Yield %"
            },
            {
                name: "Price per Sq Ft / Sq M",
                description: "Unit price of a property",
                inputs: [
                    { label: "Total Price", variable: "price" },
                    { label: "Area (sq ft or sq m)", variable: "area" }
                ],
                formula: "price / area",
                resultLabel: "Price per Unit"
            },
            {
                name: "Cap Rate",
                description: "Capitalization rate for investment property",
                inputs: [
                    { label: "Net Operating Income (annual)", variable: "noi" },
                    { label: "Property Value", variable: "value" }
                ],
                formula: "(noi / value) * 100",
                resultLabel: "Cap Rate %"
            }
        ]
    },
    {
        category: "Loans",
        items: [
            {
                name: "Monthly Loan Payment",
                description: "Fixed monthly payment for any loan",
                inputs: [
                    { label: "Loan Amount", variable: "loan" },
                    { label: "Annual Interest Rate (%)", variable: "rate" },
                    { label: "Term (months)", variable: "months" }
                ],
                formula: "loan * (rate / 100 / 12) * Math.pow(1 + rate / 100 / 12, months) / (Math.pow(1 + rate / 100 / 12, months) - 1)",
                resultLabel: "Monthly Payment"
            },
            {
                name: "Total Interest Paid",
                description: "Total interest over the life of a loan",
                inputs: [
                    { label: "Loan Amount", variable: "loan" },
                    { label: "Annual Interest Rate (%)", variable: "rate" },
                    { label: "Term (months)", variable: "months" }
                ],
                formula: "(loan * (rate / 100 / 12) * Math.pow(1 + rate / 100 / 12, months) / (Math.pow(1 + rate / 100 / 12, months) - 1)) * months - loan",
                resultLabel: "Total Interest"
            },
            {
                name: "How Much Can I Borrow",
                description: "Max loan amount based on monthly budget",
                inputs: [
                    { label: "Monthly Budget", variable: "payment" },
                    { label: "Annual Interest Rate (%)", variable: "rate" },
                    { label: "Term (months)", variable: "months" }
                ],
                formula: "payment * (Math.pow(1 + rate / 100 / 12, months) - 1) / ((rate / 100 / 12) * Math.pow(1 + rate / 100 / 12, months))",
                resultLabel: "Max Loan"
            },
            {
                name: "Debt-to-Income Ratio",
                description: "Monthly debt payments as % of income",
                inputs: [
                    { label: "Monthly Debt Payments", variable: "debt" },
                    { label: "Monthly Gross Income", variable: "income" }
                ],
                formula: "(debt / income) * 100",
                resultLabel: "DTI %"
            }
        ]
    },
    {
        category: "Crypto & Trading",
        items: [
            {
                name: "Position Size",
                description: "How much to buy based on risk tolerance",
                inputs: [
                    { label: "Account Balance", variable: "balance" },
                    { label: "Risk per Trade (%)", variable: "risk" },
                    { label: "Entry Price", variable: "entry" },
                    { label: "Stop Loss Price", variable: "stop" }
                ],
                formula: "(balance * risk / 100) / Math.abs(entry - stop)",
                resultLabel: "Units to Buy"
            },
            {
                name: "Liquidation Price (Long)",
                description: "Price at which a leveraged long gets liquidated",
                inputs: [
                    { label: "Entry Price", variable: "entry" },
                    { label: "Leverage", variable: "leverage" }
                ],
                formula: "entry * (1 - 1 / leverage)",
                resultLabel: "Liquidation Price"
            },
            {
                name: "Liquidation Price (Short)",
                description: "Price at which a leveraged short gets liquidated",
                inputs: [
                    { label: "Entry Price", variable: "entry" },
                    { label: "Leverage", variable: "leverage" }
                ],
                formula: "entry * (1 + 1 / leverage)",
                resultLabel: "Liquidation Price"
            },
            {
                name: "Leveraged PnL",
                description: "Profit/loss with leverage",
                inputs: [
                    { label: "Position Size", variable: "size" },
                    { label: "Entry Price", variable: "entry" },
                    { label: "Exit Price", variable: "exit" },
                    { label: "Leverage", variable: "leverage" }
                ],
                formula: "size * ((exit - entry) / entry) * leverage",
                resultLabel: "PnL"
            },
            {
                name: "DCA Average Price",
                description: "Average cost after dollar-cost averaging (2 buys)",
                inputs: [
                    { label: "Buy 1 Amount ($)", variable: "amt1" },
                    { label: "Buy 1 Price", variable: "price1" },
                    { label: "Buy 2 Amount ($)", variable: "amt2" },
                    { label: "Buy 2 Price", variable: "price2" }
                ],
                formula: "(amt1 + amt2) / (amt1 / price1 + amt2 / price2)",
                resultLabel: "Avg Price"
            },
            {
                name: "Impermanent Loss",
                description: "IL percentage for a liquidity pool (price ratio change)",
                inputs: [
                    { label: "Price Change Ratio (e.g. 2 = doubled)", variable: "r" }
                ],
                formula: "(2 * Math.sqrt(r) / (1 + r) - 1) * 100",
                resultLabel: "IL %"
            }
        ]
    },
    {
        category: "Fitness & Health",
        items: [
            {
                name: "BMI",
                description: "Body Mass Index (metric)",
                inputs: [
                    { label: "Weight (kg)", variable: "weight" },
                    { label: "Height (cm)", variable: "height" }
                ],
                formula: "weight / Math.pow(height / 100, 2)",
                resultLabel: "BMI"
            },
            {
                name: "BMI (Imperial)",
                description: "Body Mass Index using lbs and inches",
                inputs: [
                    { label: "Weight (lbs)", variable: "weight" },
                    { label: "Height (inches)", variable: "height" }
                ],
                formula: "(weight / Math.pow(height, 2)) * 703",
                resultLabel: "BMI"
            },
            {
                name: "Daily Calories (BMR)",
                description: "Basal metabolic rate (Mifflin-St Jeor, male)",
                inputs: [
                    { label: "Weight (kg)", variable: "weight" },
                    { label: "Height (cm)", variable: "height" },
                    { label: "Age (years)", variable: "age" }
                ],
                formula: "10 * weight + 6.25 * height - 5 * age + 5",
                resultLabel: "BMR (kcal)"
            },
            {
                name: "Daily Calories (BMR, Female)",
                description: "Basal metabolic rate (Mifflin-St Jeor, female)",
                inputs: [
                    { label: "Weight (kg)", variable: "weight" },
                    { label: "Height (cm)", variable: "height" },
                    { label: "Age (years)", variable: "age" }
                ],
                formula: "10 * weight + 6.25 * height - 5 * age - 161",
                resultLabel: "BMR (kcal)"
            },
            {
                name: "Calorie Deficit / Surplus",
                description: "Daily calorie target for weight change",
                inputs: [
                    { label: "Maintenance Calories", variable: "maintenance" },
                    { label: "Target Change (kg/week)", variable: "change" }
                ],
                formula: "maintenance + change * 1100",
                resultLabel: "Daily Target (kcal)"
            },
            {
                name: "One Rep Max (Epley)",
                description: "Estimated 1RM from submaximal lift",
                inputs: [
                    { label: "Weight Lifted", variable: "weight" },
                    { label: "Reps Performed", variable: "reps" }
                ],
                formula: "weight * (1 + reps / 30)",
                resultLabel: "Estimated 1RM"
            },
            {
                name: "Pace Calculator",
                description: "Minutes per km from distance and time",
                inputs: [
                    { label: "Distance (km)", variable: "dist" },
                    { label: "Time (minutes)", variable: "time" }
                ],
                formula: "time / dist",
                resultLabel: "Min / km"
            },
            {
                name: "Body Fat % (Navy Method, Male)",
                description: "Estimate body fat using tape measurements (cm)",
                inputs: [
                    { label: "Waist (cm)", variable: "waist" },
                    { label: "Neck (cm)", variable: "neck" },
                    { label: "Height (cm)", variable: "height" }
                ],
                formula: "495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450",
                resultLabel: "Body Fat %"
            }
        ]
    },
    {
        category: "Business",
        items: [
            {
                name: "Gross Margin",
                description: "Gross margin percentage",
                inputs: [
                    { label: "Revenue", variable: "revenue" },
                    { label: "Cost of Goods", variable: "cogs" }
                ],
                formula: "((revenue - cogs) / revenue) * 100",
                resultLabel: "Margin %"
            },
            {
                name: "Customer Lifetime Value",
                description: "CLV from average purchase data",
                inputs: [
                    { label: "Avg Purchase Value", variable: "avg" },
                    { label: "Purchases per Year", variable: "freq" },
                    { label: "Customer Lifespan (years)", variable: "years" }
                ],
                formula: "avg * freq * years",
                resultLabel: "CLV"
            },
            {
                name: "Cost per Acquisition",
                description: "CPA from marketing spend",
                inputs: [
                    { label: "Total Marketing Spend", variable: "spend" },
                    { label: "New Customers Acquired", variable: "customers" }
                ],
                formula: "spend / customers",
                resultLabel: "CPA"
            },
            {
                name: "Conversion Rate",
                description: "Percentage of visitors that convert",
                inputs: [
                    { label: "Conversions", variable: "conversions" },
                    { label: "Total Visitors", variable: "visitors" }
                ],
                formula: "(conversions / visitors) * 100",
                resultLabel: "Rate %"
            },
            {
                name: "Monthly Recurring Revenue",
                description: "MRR from subscribers",
                inputs: [
                    { label: "Number of Subscribers", variable: "subs" },
                    { label: "Avg Monthly Revenue per Sub", variable: "arpu" }
                ],
                formula: "subs * arpu",
                resultLabel: "MRR"
            }
        ]
    },
    {
        category: "Everyday",
        items: [
            {
                name: "Tip Calculator",
                description: "Tip amount and total bill",
                inputs: [
                    { label: "Bill Amount", variable: "bill" },
                    { label: "Tip (%)", variable: "tip" }
                ],
                formula: "bill * (1 + tip / 100)",
                resultLabel: "Total with Tip"
            },
            {
                name: "Split Bill",
                description: "Each person's share including tip",
                inputs: [
                    { label: "Bill Amount", variable: "bill" },
                    { label: "Tip (%)", variable: "tip" },
                    { label: "Number of People", variable: "people" }
                ],
                formula: "bill * (1 + tip / 100) / people",
                resultLabel: "Per Person"
            },
            {
                name: "Fuel Cost for Trip",
                description: "How much fuel will cost for a road trip",
                inputs: [
                    { label: "Distance (km)", variable: "dist" },
                    { label: "Fuel Consumption (L/100km)", variable: "consumption" },
                    { label: "Fuel Price (per L)", variable: "price" }
                ],
                formula: "(dist / 100) * consumption * price",
                resultLabel: "Fuel Cost"
            },
            {
                name: "Unit Price Comparison",
                description: "Price per unit to compare deals",
                inputs: [
                    { label: "Total Price", variable: "price" },
                    { label: "Quantity / Weight", variable: "qty" }
                ],
                formula: "price / qty",
                resultLabel: "Price per Unit"
            }
        ]
    }
];
