/* LAMF DAILY MIS - MySQL 8+ / Nexus
   Internal Test: five specified LANs and blank/NULL client names.
   Actual Customer Business excludes Internal Test and unresolved mappings.
   Overall Business includes all channels.
   FTD = yesterday; MTD and FYTD include today.
   First withdrawal inferred by date and deductions; no transaction ID available.
   LMS fee allocation is estimated, not transaction-level fee evidence.
   Current master may omit historical loans; reconcile unmapped and duplicate records.
   Actual principal/interest period splits unavailable without historical snapshots.
   Output formatted as text for display. CURDATE uses database session timezone.
*/

WITH internal_test_lans AS (
    SELECT 'SCCLMF20260900010' AS lan
    UNION ALL SELECT 'SCCLMF20260900011'
    UNION ALL SELECT 'SCCLMF20260900013'
    UNION ALL SELECT 'SCCLMF20260900001'
    UNION ALL SELECT 'SCCLMF20261000036'
),

periods AS (

    SELECT
        'Today' AS period,
        CURDATE() AS start_date,
        CURDATE() + INTERVAL 1 DAY AS end_date

    UNION ALL

    SELECT
        'FTD',
        CURDATE() - INTERVAL 1 DAY,
        CURDATE()

    UNION ALL

    SELECT
        'MTD',
        CAST(DATE_FORMAT(CURDATE(), '%Y-%m-01') AS DATE),
        CURDATE() + INTERVAL 1 DAY

    UNION ALL

    SELECT
        'FYTD',
        CAST(CONCAT(
            YEAR(CURDATE()) -
            CASE WHEN MONTH(CURDATE()) < 4
                 THEN 1 ELSE 0 END,
            '-04-01'
        ) AS DATE),
        CURDATE() + INTERVAL 1 DAY

    UNION ALL

    SELECT
        'Till Date',
        CAST('1900-01-01' AS DATE),
        CURDATE() + INTERVAL 1 DAY

    UNION ALL SELECT 'Current Position', NULL, NULL
),

/* =========================================
   1. LMS LOAN MASTER
   ========================================= */

loan_master_raw AS (

    SELECT
        loannumber,
        customer_id,
        reportdate,
        sanction_amount,
        Loanlodgementdate,
        loan_status,

        CASE
            WHEN loannumber IN (SELECT lan FROM internal_test_lans)
            THEN 'Internal Test'
            WHEN client_name IS NULL
                OR TRIM(client_name) = ''
                OR LOWER(TRIM(client_name)) = 'null'
            THEN 'Internal Test'
            ELSE TRIM(client_name)
        END AS client,

        COALESCE(PFEE_PAID, 0)
            AS processing_fee,

        COALESCE(PLEDGE, 0)
            AS pledge_charges,

        COALESCE(COLLATERAL_RELEASE, 0)
            AS collateral_release_charges,

        COALESCE(STAMPDUTY, 0)
            AS stamp_duty,

        COALESCE(Principle_amount_Collected, 0)
            AS actual_principal_collected,

        COALESCE(interest_Collected, 0)
            AS actual_interest_collected,

        COALESCE(Current_principalOutstanding, 0)
            AS principal_outstanding,

        COALESCE(Current_interestAccrued, 0)
            AS accrued_interest,

        COALESCE(Current_interestDue, 0)
            AS outstanding_interest_due,

        COALESCE(Current_MarketValue, 0)
            AS collateral_market_value,

        COALESCE(Current_DrawingPower, 0)
            AS drawing_power

    FROM
        @lamf_prod_dwh.sccl_report.vw_lcc_today_live

    WHERE loannumber IS NOT NULL
),

/* Keep one row per loan, preferring the latest report.
   Same-date duplicate records require source validation. */
loan_master AS (
    SELECT * FROM (
        SELECT r.*, ROW_NUMBER() OVER (
            PARTITION BY loannumber ORDER BY reportdate DESC,
            client ASC, sanction_amount DESC, Loanlodgementdate DESC,
            principal_outstanding DESC, actual_principal_collected DESC
        ) AS rn
        FROM loan_master_raw r
    ) x WHERE rn = 1
),

/* =========================================
   2. UNIQUE LOAN TO CLIENT MAPPING
   ========================================= */

client_mapping AS (
    SELECT l.loannumber, c.client,
           l.processing_fee, l.pledge_charges,
           l.collateral_release_charges, l.stamp_duty
    FROM loan_master l
    JOIN (
        SELECT loannumber,
               CASE WHEN COUNT(DISTINCT client) = 1 THEN MAX(client)
                    ELSE 'Conflicting Client Mapping' END AS client
        FROM loan_master_raw GROUP BY loannumber
    ) c ON c.loannumber = l.loannumber
),

mapped_loan_master AS (
    SELECT l.*, m.client AS mapped_client
    FROM loan_master l JOIN client_mapping m ON l.loannumber = m.loannumber
),

/* =========================================
   3. APPROVED WITHDRAWAL TRANSACTIONS

   Identify first withdrawal across the
   entire available transaction history.
   ========================================= */

ranked_disbursements AS (

    SELECT
        d.loan_id,
        d.customer_id,
        d.amount,
        d.net_amount,
        d.disbursed_on,

        ROW_NUMBER() OVER (
            PARTITION BY d.loan_id
            ORDER BY
                d.disbursed_on ASC,
                (d.amount - d.net_amount) DESC,
                d.amount ASC,
                d.net_amount ASC
        ) AS withdrawal_number

    FROM
        @lamf_prod_dwh.sccl_report.vw_disbursements d

    WHERE d.status = 'APPROVED'
        AND d.disbursed_on IS NOT NULL
        AND d.loan_id IS NOT NULL
        AND d.disbursed_on < CURDATE() + INTERVAL 1 DAY
),

/* =========================================
   4. WITHDRAWAL AND CHARGE BIFURCATION

   All initial charges are allocated only
   to the first successful withdrawal.
   ========================================= */

disbursement_data AS (

    SELECT
        d.loan_id,
        d.customer_id,
        d.amount,
        d.net_amount,
        d.disbursed_on,
        d.withdrawal_number,

        CASE WHEN d.loan_id IN (SELECT lan FROM internal_test_lans)
             THEN 'Internal Test'
             ELSE COALESCE(m.client, 'Unmatched Loan ID') END
            AS client,

        d.amount - d.net_amount
            AS total_deductions,

        CASE
            WHEN d.withdrawal_number = 1
            THEN COALESCE(m.processing_fee, 0)
            ELSE 0
        END AS processing_fee,

        CASE
            WHEN d.withdrawal_number = 1
            THEN COALESCE(m.pledge_charges, 0)
            ELSE 0
        END AS pledge_charges,

        CASE
            WHEN d.withdrawal_number = 1
            THEN COALESCE(m.collateral_release_charges, 0)
            ELSE 0
        END AS collateral_release_charges,

        CASE
            WHEN d.withdrawal_number = 1
            THEN COALESCE(m.stamp_duty, 0)
            ELSE 0
        END AS stamp_duty

    FROM ranked_disbursements d

    LEFT JOIN client_mapping m
        ON d.loan_id = m.loannumber
),

/* =========================================
   5. COLLECTION TRANSACTIONS

   REPAYMENT = Manual repayment
   INTEREST  = Automatic interest collection

   Manual repayment is not necessarily
   equal to principal collection.
   ========================================= */

collection_data AS (

    SELECT
        r.Loan_id,
        r.amount,
        r.`date`,
        r.type,

        CASE WHEN r.Loan_id IN (SELECT lan FROM internal_test_lans)
             THEN 'Internal Test'
             ELSE COALESCE(m.client, 'Unmatched Loan ID') END
            AS client

    FROM
        @lamf_prod_dwh.sccl_report.vw_disbursement_repayments r

    LEFT JOIN client_mapping m
        ON r.Loan_id = m.loannumber

    WHERE r.type IN ('REPAYMENT', 'INTEREST')
),

/* =========================================
   6. AUTOMATIC CLIENT / LSP IDENTIFICATION
   ========================================= */

client_list AS (

    SELECT client FROM client_mapping

    UNION

    SELECT client FROM disbursement_data

    UNION

    SELECT client FROM collection_data
),

report_groups AS (

    SELECT
        0 AS is_overall,
        client AS report_group

    FROM client_list

    UNION ALL

    SELECT
        1,
        'OVERALL BUSINESS'

    UNION ALL
    SELECT 2, 'ACTUAL CUSTOMER BUSINESS'
),

report_base AS (

    SELECT
        g.is_overall,
        g.report_group,
        p.period,
        p.start_date,
        p.end_date

    FROM report_groups g

    CROSS JOIN periods p
),

/* =========================================
   7. LOAN LODGEMENT AND SANCTION SUMMARY
   ========================================= */

loan_summary AS (

    SELECT
        b.is_overall,
        b.report_group,
        b.period,

        COUNT(DISTINCT l.loannumber)
            AS lodgement_count,

        COALESCE(SUM(l.sanction_amount), 0)
            AS sanction_amount

    FROM report_base b

    LEFT JOIN mapped_loan_master l

        ON l.Loanlodgementdate >= b.start_date
        AND l.Loanlodgementdate < b.end_date

        AND (
            b.is_overall = 1
            OR (b.is_overall = 2 AND l.mapped_client NOT IN ('Internal Test', 'Unmatched Loan ID', 'Conflicting Client Mapping'))
            OR (b.is_overall = 0 AND l.mapped_client = b.report_group)
        )

    GROUP BY
        b.is_overall,
        b.report_group,
        b.period
),

/* =========================================
   8. DISBURSEMENT SUMMARY
   ========================================= */

disbursement_summary AS (

    SELECT
        b.is_overall,
        b.report_group,
        b.period,

        COUNT(DISTINCT d.customer_id)
            AS disbursed_customers,

        COUNT(DISTINCT d.loan_id)
            AS disbursed_loans,

        COUNT(d.loan_id)
            AS withdrawal_count,

        SUM(
            CASE WHEN d.withdrawal_number = 1
                 THEN 1 ELSE 0 END
        ) AS first_withdrawal_count,

        SUM(
            CASE WHEN d.withdrawal_number > 1
                 THEN 1 ELSE 0 END
        ) AS subsequent_withdrawal_count,

        COALESCE(SUM(d.amount), 0)
            AS gross_disbursement,

        COALESCE(SUM(
            CASE WHEN d.withdrawal_number = 1
                 THEN d.amount ELSE 0 END
        ), 0) AS first_withdrawal_amount,

        COALESCE(SUM(
            CASE WHEN d.withdrawal_number > 1
                 THEN d.amount ELSE 0 END
        ), 0) AS subsequent_withdrawal_amount,

        COALESCE(SUM(d.net_amount), 0)
            AS net_disbursement,

        COALESCE(SUM(d.total_deductions), 0)
            AS total_deductions,

        COALESCE(SUM(d.processing_fee), 0)
            AS processing_fee,

        COALESCE(SUM(d.pledge_charges), 0)
            AS pledge_charges,

        COALESCE(SUM(d.collateral_release_charges), 0)
            AS collateral_release_charges,

        COALESCE(SUM(d.stamp_duty), 0)
            AS stamp_duty,

        COALESCE(SUM(
            CASE WHEN d.withdrawal_number > 1
                 THEN d.total_deductions ELSE 0 END
        ), 0) AS subsequent_withdrawal_deductions

    FROM report_base b

    LEFT JOIN disbursement_data d

        ON d.disbursed_on >= b.start_date
        AND d.disbursed_on < b.end_date

        AND (
            b.is_overall = 1
            OR (b.is_overall = 2 AND d.client NOT IN ('Internal Test', 'Unmatched Loan ID', 'Conflicting Client Mapping'))
            OR (b.is_overall = 0 AND d.client = b.report_group)
        )

    GROUP BY
        b.is_overall,
        b.report_group,
        b.period
),

/* =========================================
   9. MANUAL AND AUTOMATIC COLLECTION
   ========================================= */

collection_summary AS (

    SELECT
        b.is_overall,
        b.report_group,
        b.period,

        COALESCE(SUM(
            CASE WHEN r.type = 'REPAYMENT'
                 THEN r.amount ELSE 0 END
        ), 0) AS manual_repayment_collection,

        COALESCE(SUM(
            CASE WHEN r.type = 'INTEREST'
                 THEN r.amount ELSE 0 END
        ), 0) AS auto_interest_collection,

        COALESCE(SUM(r.amount), 0)
            AS total_collection,

        SUM(
            CASE WHEN r.type = 'REPAYMENT'
                 THEN 1 ELSE 0 END
        ) AS manual_repayment_count,

        SUM(
            CASE WHEN r.type = 'INTEREST'
                 THEN 1 ELSE 0 END
        ) AS auto_interest_count,

        COUNT(r.type)
            AS collection_count,

        COUNT(DISTINCT r.Loan_id)
            AS collected_loan_count

    FROM report_base b

    LEFT JOIN collection_data r

        ON r.`date` >= b.start_date
        AND r.`date` < b.end_date

        AND (
            b.is_overall = 1
            OR (b.is_overall = 2 AND r.client NOT IN ('Internal Test', 'Unmatched Loan ID', 'Conflicting Client Mapping'))
            OR (b.is_overall = 0 AND r.client = b.report_group)
        )

    GROUP BY
        b.is_overall,
        b.report_group,
        b.period
),

/* =========================================
   10. CURRENT LMS PORTFOLIO POSITION

   These are cumulative amounts or current
   balances, not daily transaction amounts.
   ========================================= */

portfolio_summary AS (

    SELECT
        g.is_overall,
        g.report_group,

        COUNT(DISTINCT
            CASE WHEN UPPER(l.loan_status) = 'ACTIVE'
                 THEN l.loannumber END
        ) AS active_loan_count,

        COUNT(DISTINCT
            CASE WHEN UPPER(l.loan_status) = 'FORECLOSED'
                 THEN l.loannumber END
        ) AS foreclosed_loan_count,

        COALESCE(SUM(l.actual_principal_collected), 0)
            AS actual_principal_collected,

        COALESCE(SUM(l.actual_interest_collected), 0)
            AS actual_interest_collected,

        COALESCE(SUM(l.principal_outstanding), 0)
            AS principal_outstanding,

        COALESCE(SUM(l.accrued_interest), 0)
            AS accrued_interest,

        COALESCE(SUM(l.outstanding_interest_due), 0)
            AS outstanding_interest_due,

        COALESCE(SUM(
            CASE WHEN UPPER(l.loan_status) = 'ACTIVE'
                 THEN l.collateral_market_value ELSE 0 END
        ), 0) AS collateral_market_value,

        COALESCE(SUM(
            CASE WHEN UPPER(l.loan_status) = 'ACTIVE'
                 THEN l.drawing_power ELSE 0 END
        ), 0) AS drawing_power,

        SUM(CASE WHEN UPPER(l.loan_status) = 'ACTIVE' THEN l.principal_outstanding ELSE 0 END) AS active_pos,
        COUNT(l.loannumber)
            AS available_loan_records,

        MIN(l.reportdate)
            AS earliest_report_date,

        MAX(l.reportdate)
            AS latest_report_date

    FROM report_groups g

    LEFT JOIN mapped_loan_master l

        ON (
            g.is_overall = 1
            OR (g.is_overall = 2 AND l.mapped_client NOT IN ('Internal Test', 'Unmatched Loan ID', 'Conflicting Client Mapping'))
            OR (g.is_overall = 0 AND l.mapped_client = g.report_group)
        )

    GROUP BY
        g.is_overall,
        g.report_group
),

/* =========================================
   11. CONSOLIDATED BUSINESS SUMMARY
   ========================================= */

summary AS (

    SELECT
        b.is_overall,
        b.report_group,
        b.period,

        l.lodgement_count,
        l.sanction_amount,

        d.disbursed_customers,
        d.disbursed_loans,
        d.withdrawal_count,
        d.first_withdrawal_count,
        d.subsequent_withdrawal_count,

        d.gross_disbursement,
        d.first_withdrawal_amount,
        d.subsequent_withdrawal_amount,
        d.net_disbursement,

        d.total_deductions,
        d.processing_fee,
        d.pledge_charges,
        d.collateral_release_charges,
        d.stamp_duty,

        d.total_deductions -
        (
            d.processing_fee +
            d.pledge_charges +
            d.collateral_release_charges +
            d.stamp_duty
        ) AS unreconciled_deductions,

        d.subsequent_withdrawal_deductions,

        COALESCE(
            d.gross_disbursement /
            NULLIF(d.withdrawal_count, 0),
            0
        ) AS average_ticket_size,

        COALESCE(
            d.first_withdrawal_amount /
            NULLIF(d.first_withdrawal_count, 0),
            0
        ) AS average_first_ticket_size,

        COALESCE(
            d.subsequent_withdrawal_amount /
            NULLIF(d.subsequent_withdrawal_count, 0),
            0
        ) AS average_subsequent_ticket_size,

        c.manual_repayment_collection,
        c.auto_interest_collection,
        c.total_collection,
        c.manual_repayment_count,
        c.auto_interest_count,
        c.collection_count,
        c.collected_loan_count,

        /* Actual cumulative collections */

        CASE
            WHEN b.period = 'Till Date'
                AND ps.available_loan_records > 0
                AND DATE(ps.earliest_report_date) = CURDATE()
                AND DATE(ps.latest_report_date) = CURDATE()
            THEN ps.actual_principal_collected
            ELSE NULL
        END AS actual_principal_collected,

        CASE
            WHEN b.period = 'Till Date'
                AND ps.available_loan_records > 0
                AND DATE(ps.earliest_report_date) = CURDATE()
                AND DATE(ps.latest_report_date) = CURDATE()
            THEN ps.actual_interest_collected
            ELSE NULL
        END AS actual_interest_collected,

        CASE
            WHEN b.period = 'Till Date'
                AND ps.available_loan_records > 0
                AND DATE(ps.earliest_report_date) = CURDATE()
                AND DATE(ps.latest_report_date) = CURDATE()
            THEN d.gross_disbursement -
                 ps.actual_principal_collected
            ELSE NULL
        END AS net_principal_movement,

        /* Current portfolio balances */

        CASE
            WHEN b.period = 'Current Position'
                AND ps.available_loan_records > 0
                AND DATE(ps.earliest_report_date) = CURDATE()
                AND DATE(ps.latest_report_date) = CURDATE()
            THEN ps.active_loan_count
            ELSE NULL
        END AS active_loan_count,

        CASE
            WHEN b.period = 'Current Position'
                AND ps.available_loan_records > 0
                AND DATE(ps.earliest_report_date) = CURDATE()
                AND DATE(ps.latest_report_date) = CURDATE()
            THEN ps.foreclosed_loan_count
            ELSE NULL
        END AS foreclosed_loan_count,

        CASE
            WHEN b.period = 'Current Position'
                AND ps.available_loan_records > 0
                AND DATE(ps.earliest_report_date) = CURDATE()
                AND DATE(ps.latest_report_date) = CURDATE()
            THEN ps.principal_outstanding
            ELSE NULL
        END AS principal_outstanding,

        CASE
            WHEN b.period = 'Current Position'
                AND ps.available_loan_records > 0
                AND DATE(ps.earliest_report_date) = CURDATE()
                AND DATE(ps.latest_report_date) = CURDATE()
            THEN ps.accrued_interest
            ELSE NULL
        END AS accrued_interest,

        CASE
            WHEN b.period = 'Current Position'
                AND ps.available_loan_records > 0
                AND DATE(ps.earliest_report_date) = CURDATE()
                AND DATE(ps.latest_report_date) = CURDATE()
            THEN ps.outstanding_interest_due
            ELSE NULL
        END AS outstanding_interest_due,

        CASE
            WHEN b.period = 'Current Position'
                AND ps.available_loan_records > 0
                AND DATE(ps.earliest_report_date) = CURDATE()
                AND DATE(ps.latest_report_date) = CURDATE()
            THEN ps.collateral_market_value
            ELSE NULL
        END AS collateral_market_value,

        CASE
            WHEN b.period = 'Current Position'
                AND ps.available_loan_records > 0
                AND DATE(ps.earliest_report_date) = CURDATE()
                AND DATE(ps.latest_report_date) = CURDATE()
            THEN ps.drawing_power
            ELSE NULL
        END AS drawing_power,
        CASE WHEN b.period = 'Current Position'
            AND DATE(ps.earliest_report_date) = CURDATE()
            AND DATE(ps.latest_report_date) = CURDATE()
            THEN 100 * ps.active_pos / NULLIF(ps.collateral_market_value, 0)
        END AS portfolio_ltv,
        CASE WHEN b.period = 'Till Date'
            AND DATE(ps.earliest_report_date) = CURDATE()
            AND DATE(ps.latest_report_date) = CURDATE()
            THEN d.gross_disbursement - ps.actual_principal_collected - ps.principal_outstanding
        END AS principal_reconciliation

    FROM report_base b

    LEFT JOIN loan_summary l
        ON b.is_overall = l.is_overall
        AND b.report_group = l.report_group
        AND b.period = l.period

    LEFT JOIN disbursement_summary d
        ON b.is_overall = d.is_overall
        AND b.report_group = d.report_group
        AND b.period = d.period

    LEFT JOIN collection_summary c
        ON b.is_overall = c.is_overall
        AND b.report_group = c.report_group
        AND b.period = c.period

    LEFT JOIN portfolio_summary ps
        ON b.is_overall = ps.is_overall
        AND b.report_group = ps.report_group
),

/* =========================================
   12. METRIC DEFINITIONS
   ========================================= */

metric_definitions AS (

    SELECT 1 AS sl_no,
        'LOAN LODGEMENT & SANCTION' AS category,
        'Loan Lodgement Count' AS particulars,
        'COUNT' AS value_type

    UNION ALL SELECT
        2, 'LOAN LODGEMENT & SANCTION',
        'Sanction Amount', 'AMOUNT'

    UNION ALL SELECT
        3, 'DISBURSEMENT & WITHDRAWALS',
        'Disbursed Customer Count', 'COUNT'

    UNION ALL SELECT
        4, 'DISBURSEMENT & WITHDRAWALS',
        'Disbursed Loan Count', 'COUNT'

    UNION ALL SELECT
        5, 'DISBURSEMENT & WITHDRAWALS',
        'Total Withdrawal Count', 'COUNT'

    UNION ALL SELECT
        6, 'DISBURSEMENT & WITHDRAWALS',
        'First Withdrawal Count', 'COUNT'

    UNION ALL SELECT
        7, 'DISBURSEMENT & WITHDRAWALS',
        'Subsequent Withdrawal Count', 'COUNT'

    UNION ALL SELECT
        8, 'DISBURSEMENT & WITHDRAWALS',
        'Gross Disbursement Amount (Before Deductions)',
        'AMOUNT'

    UNION ALL SELECT
        9, 'DISBURSEMENT & WITHDRAWALS',
        'First Withdrawal Amount (Gross)', 'AMOUNT'

    UNION ALL SELECT
        10, 'DISBURSEMENT & WITHDRAWALS',
        'Subsequent Withdrawal Amount (Gross)', 'AMOUNT'

    UNION ALL SELECT
        11, 'DISBURSEMENT & WITHDRAWALS',
        'Net Disbursement Amount (After Deductions)',
        'AMOUNT'

    UNION ALL SELECT
        12, 'CHARGES & DEDUCTIONS',
        'Total Deductions (Gross - Net)', 'AMOUNT'

    UNION ALL SELECT
        13, 'CHARGES & DEDUCTIONS',
        'Processing Fee (Incl. GST - LMS Allocated)', 'AMOUNT'

    UNION ALL SELECT
        14, 'CHARGES & DEDUCTIONS',
        'Pledge Charges (Incl. GST - LMS Allocated)', 'AMOUNT'

    UNION ALL SELECT
        15, 'CHARGES & DEDUCTIONS',
        'Collateral Release Charges (Incl. GST - LMS Allocated)',
        'AMOUNT'

    UNION ALL SELECT
        16, 'CHARGES & DEDUCTIONS',
        'Stamp Duty (LMS Allocated)', 'AMOUNT'

    UNION ALL SELECT
        17, 'CHARGES & DEDUCTIONS',
        'Unreconciled Deductions (Total - Known Charges)',
        'AMOUNT'

    UNION ALL SELECT
        18, 'CHARGES & DEDUCTIONS',
        'Subsequent Withdrawal Deductions (Expected Zero)',
        'AMOUNT'

    UNION ALL SELECT
        19, 'AVERAGE TICKET SIZE',
        'Average Withdrawal Ticket Size (Gross / Total Withdrawal Count)',
        'AMOUNT'

    UNION ALL SELECT
        20, 'AVERAGE TICKET SIZE',
        'Average First Withdrawal Ticket Size (First Amount / First Count)',
        'AMOUNT'

    UNION ALL SELECT
        21, 'AVERAGE TICKET SIZE',
        'Average Subsequent Withdrawal Ticket Size (Subsequent Amount / Subsequent Count)',
        'AMOUNT'

    UNION ALL SELECT
        22, 'COLLECTION PERFORMANCE',
        'Manual Repayment Collection (REPAYMENT)',
        'AMOUNT'

    UNION ALL SELECT
        23, 'COLLECTION PERFORMANCE',
        'Automatic Interest Collection (eMandate)',
        'AMOUNT'

    UNION ALL SELECT
        24, 'COLLECTION PERFORMANCE',
        'Total Collection (Manual + Automatic)',
        'AMOUNT'

    UNION ALL SELECT
        25, 'COLLECTION PERFORMANCE',
        'Manual Repayment Transaction Count', 'COUNT'

    UNION ALL SELECT
        26, 'COLLECTION PERFORMANCE',
        'Automatic Interest Transaction Count', 'COUNT'

    UNION ALL SELECT
        27, 'COLLECTION PERFORMANCE',
        'Total Collection Transaction Count', 'COUNT'

    UNION ALL SELECT
        28, 'COLLECTION PERFORMANCE',
        'Unique Collected Loan Count', 'COUNT'

    UNION ALL SELECT
        29, 'ACTUAL COLLECTION APPORTIONMENT',
        'Actual Principal Collected (Cumulative LMS)',
        'AMOUNT'

    UNION ALL SELECT
        30, 'ACTUAL COLLECTION APPORTIONMENT',
        'Actual Interest Collected (All Modes - Cumulative LMS)',
        'AMOUNT'

    UNION ALL SELECT
        31, 'ACTUAL COLLECTION APPORTIONMENT',
        'Net Principal Movement (Gross - Actual Principal Collected)',
        'AMOUNT'

    UNION ALL SELECT
        32, 'LOAN PORTFOLIO POSITION',
        'Active Loan Count (Current)', 'COUNT'

    UNION ALL SELECT
        33, 'LOAN PORTFOLIO POSITION',
        'Foreclosed Loan Count (Current)', 'COUNT'

    UNION ALL SELECT
        34, 'LOAN PORTFOLIO POSITION',
        'Principal Outstanding - POS (Current)', 'AMOUNT'

    UNION ALL SELECT
        35, 'LOAN PORTFOLIO POSITION',
        'Accrued Interest (Current)', 'AMOUNT'

    UNION ALL SELECT
        36, 'LOAN PORTFOLIO POSITION',
        'Outstanding Interest Due (Current)', 'AMOUNT'

    UNION ALL SELECT
        37, 'LOAN PORTFOLIO POSITION',
        'Collateral Market Value (Active Loans)', 'AMOUNT'

    UNION ALL SELECT
        38, 'LOAN PORTFOLIO POSITION',
        'Drawing Power (Active Loans)', 'AMOUNT'
    UNION ALL SELECT 39, 'LOAN PORTFOLIO POSITION',
        'Portfolio LTV (Active POS / Active Collateral Value x 100)', 'PERCENT'
    UNION ALL SELECT 40, 'ADDITIONAL BUSINESS METRICS',
        'Average Sanction Ticket (Sanction / Lodgement Count)', 'AMOUNT'
    UNION ALL SELECT 41, 'ADDITIONAL BUSINESS METRICS',
        'Average Disbursement per Loan (Gross / Disbursed Loans)', 'AMOUNT'
    UNION ALL SELECT 42, 'ADDITIONAL BUSINESS METRICS',
        'Total Known Initial Charges (PF + Pledge + Release + Stamp)', 'AMOUNT'
    UNION ALL SELECT 43, 'ADDITIONAL BUSINESS METRICS',
        'First Withdrawal Deductions (Gross - Net)', 'AMOUNT'
    UNION ALL SELECT 44, 'ADDITIONAL BUSINESS METRICS',
        'Principal Reconciliation Difference (Gross - Principal Collected - POS)', 'AMOUNT'
),

/* =========================================
   13. CONVERT ALL METRICS INTO ROWS
   ========================================= */

metrics AS (

    SELECT
        s.is_overall,
        s.report_group,
        s.period,

        m.sl_no,
        m.category,
        m.particulars,
        m.value_type,

        CASE WHEN s.period = 'Current Position' AND m.sl_no NOT BETWEEN 32 AND 39 THEN NULL ELSE CASE m.sl_no

            WHEN 1 THEN s.lodgement_count
            WHEN 2 THEN s.sanction_amount

            WHEN 3 THEN s.disbursed_customers
            WHEN 4 THEN s.disbursed_loans
            WHEN 5 THEN s.withdrawal_count
            WHEN 6 THEN s.first_withdrawal_count
            WHEN 7 THEN s.subsequent_withdrawal_count
            WHEN 8 THEN s.gross_disbursement
            WHEN 9 THEN s.first_withdrawal_amount
            WHEN 10 THEN s.subsequent_withdrawal_amount
            WHEN 11 THEN s.net_disbursement

            WHEN 12 THEN s.total_deductions
            WHEN 13 THEN s.processing_fee
            WHEN 14 THEN s.pledge_charges
            WHEN 15 THEN s.collateral_release_charges
            WHEN 16 THEN s.stamp_duty
            WHEN 17 THEN s.unreconciled_deductions
            WHEN 18 THEN s.subsequent_withdrawal_deductions

            WHEN 19 THEN s.average_ticket_size
            WHEN 20 THEN s.average_first_ticket_size
            WHEN 21 THEN s.average_subsequent_ticket_size

            WHEN 22 THEN s.manual_repayment_collection
            WHEN 23 THEN s.auto_interest_collection
            WHEN 24 THEN s.total_collection
            WHEN 25 THEN s.manual_repayment_count
            WHEN 26 THEN s.auto_interest_count
            WHEN 27 THEN s.collection_count
            WHEN 28 THEN s.collected_loan_count

            WHEN 29 THEN s.actual_principal_collected
            WHEN 30 THEN s.actual_interest_collected
            WHEN 31 THEN s.net_principal_movement

            WHEN 32 THEN s.active_loan_count
            WHEN 33 THEN s.foreclosed_loan_count
            WHEN 34 THEN s.principal_outstanding
            WHEN 35 THEN s.accrued_interest
            WHEN 36 THEN s.outstanding_interest_due
            WHEN 37 THEN s.collateral_market_value
            WHEN 38 THEN s.drawing_power
            WHEN 39 THEN s.portfolio_ltv
            WHEN 40 THEN COALESCE(s.sanction_amount / NULLIF(s.lodgement_count, 0), 0)
            WHEN 41 THEN COALESCE(s.gross_disbursement / NULLIF(s.disbursed_loans, 0), 0)
            WHEN 42 THEN s.processing_fee + s.pledge_charges + s.collateral_release_charges + s.stamp_duty
            WHEN 43 THEN s.total_deductions - s.subsequent_withdrawal_deductions
            WHEN 44 THEN s.principal_reconciliation

        END END AS value

    FROM summary s

    CROSS JOIN metric_definitions m
),

/* =========================================
   14. INDIAN CURRENCY FORMATTING
   ========================================= */

formatted_metrics AS (

    SELECT
        is_overall,
        report_group,
        sl_no,
        category,
        particulars,
        period,

        CASE

            WHEN value IS NULL
            THEN 'N/A'

            WHEN value_type = 'PERCENT' THEN CONCAT(FORMAT(value, 2), '%')

            WHEN value_type = 'AMOUNT'
            THEN CONCAT(
                CASE WHEN value < 0
                     THEN '-' ELSE '' END,
                '₹',
                FORMAT(ABS(value), 2, 'en_IN')
            )

            ELSE FORMAT(value, 0, 'en_IN')

        END AS formatted_value

    FROM metrics
),

/* =========================================
   15. PIVOT REPORTING PERIODS
   ========================================= */

pivot_report AS (

    SELECT
        is_overall,
        report_group,
        sl_no,
        category,
        particulars,

        MAX(
            CASE WHEN period = 'Today'
                 THEN formatted_value END
        ) AS today_value,

        MAX(
            CASE WHEN period = 'FTD'
                 THEN formatted_value END
        ) AS ftd_value,

        MAX(
            CASE WHEN period = 'MTD'
                 THEN formatted_value END
        ) AS mtd_value,

        MAX(
            CASE WHEN period = 'FYTD'
                 THEN formatted_value END
        ) AS fytd_value,

        MAX(
            CASE WHEN period = 'Till Date'
                 THEN formatted_value END
        ) AS till_date_value,
        MAX(CASE WHEN period = 'Current Position' THEN formatted_value END) AS current_position_value

    FROM formatted_metrics

    GROUP BY
        is_overall,
        report_group,
        sl_no,
        category,
        particulars
),

/* =========================================
   16. ADD CLIENT AND CATEGORY HEADERS
   ========================================= */

final_report AS (

    /* Client header */

    SELECT
        is_overall,
        report_group,
        0 AS sort_order,
        '' AS serial_number,

        CONCAT(
            '========== ',
            UPPER(report_group),
            ' =========='
        ) AS particulars,

        '' AS today_value,
        '' AS ftd_value,
        '' AS mtd_value,
        '' AS fytd_value,
        '' AS till_date_value,
        '' AS current_position_value

    FROM report_groups

    UNION ALL

    /* Category headers */

    SELECT
        is_overall,
        report_group,

        MIN(sl_no) * 10 - 1 AS sort_order,

        '' AS serial_number,

        CONCAT('--- ', category, ' ---')
            AS particulars,

        '',
        '',
        '',
        '',
        '',
        ''

    FROM pivot_report

    GROUP BY
        is_overall,
        report_group,
        category

    UNION ALL

    /* Actual metric rows */

    SELECT
        is_overall,
        report_group,
        sl_no * 10 AS sort_order,
        CAST(sl_no AS CHAR) AS serial_number,
        particulars,
        today_value,
        ftd_value,
        mtd_value,
        fytd_value,
        till_date_value,
        current_position_value

    FROM pivot_report
)

/* =========================================
   17. FINAL OVERALL + LSP-WISE MIS
   ========================================= */

SELECT
    serial_number AS `S.No`,
    particulars AS `Particulars`,
    today_value AS `Today`,
    ftd_value AS `FTD`,
    mtd_value AS `MTD`,
    fytd_value AS `FYTD`,
    till_date_value AS `Till Date`,
    current_position_value AS `Current Position`

FROM final_report

ORDER BY

    CASE
        WHEN is_overall = 1 THEN 0
        WHEN is_overall = 2 THEN 1
        WHEN UPPER(report_group) = 'SCCL LOS' THEN 2
        WHEN report_group = 'Internal Test' THEN 4
        WHEN report_group = 'Unmatched Loan ID' THEN 5
        WHEN report_group = 'Conflicting Client Mapping' THEN 6
        ELSE 3
    END,

    report_group,
    sort_order;
