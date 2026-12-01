<?php

namespace App\Http\Controllers;

use App\Models\EducationalInstitution;
use App\Models\MonthlyReport;
use App\Models\ReportPeriod;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $summaries = [];
        $currentPeriods = ReportPeriod::current()
            ->orderByDesc('start_date')
            ->orderByDesc('id')
            ->get();

        $activePeriod = $currentPeriods->first();
        $activePeriodData = $activePeriod ? [
            'month' => $activePeriod->month_name,
            'year' => $activePeriod->year,
            'startDate' => $activePeriod->start_date->format('d/m/Y'),
            'endDate' => $activePeriod->end_date->format('d/m/Y'),
            'daysRemaining' => max(0, (int) now()->startOfDay()->diffInDays($activePeriod->end_date->copy()->startOfDay(), false)),
        ] : null;

        if ($user->role === 'director') {
            $institutionIds = $user->institutions()->select('educational_institutions.id');

            if ($currentPeriods->isNotEmpty()) {
                $reports = MonthlyReport::query()
                    ->whereIn('institution_id', $institutionIds)
                    ->join('report_periods', function ($join) {
                        $join->on('monthly_reports.month', '=', 'report_periods.month')
                            ->on('monthly_reports.year', '=', 'report_periods.year');
                    })
                    ->whereIn('report_periods.id', $currentPeriods->modelKeys())
                    ->selectRaw('report_periods.id as period_id, monthly_reports.status, count(*) as total')
                    ->groupBy('report_periods.id', 'monthly_reports.status')
                    ->get()
                    ->groupBy('period_id');

                $summaries = $currentPeriods->map(function (ReportPeriod $period) use ($reports): array {
                    $counts = $reports->get($period->id, collect())->pluck('total', 'status');

                    return [
                        'month' => $period->month_name,
                        'year' => $period->year,
                        'endDate' => $period->end_date->format('d/m/Y'),
                        'pending' => (int) ($counts['pending'] ?? 0),
                        'observed' => (int) ($counts['observed'] ?? 0),
                        'approved' => (int) ($counts['approved'] ?? 0),
                        'rejected' => (int) ($counts['rejected'] ?? 0),
                    ];
                })->all();
            }

            $statusCounts = MonthlyReport::query()
                ->whereIn('institution_id', $institutionIds)
                ->selectRaw('status, count(*) as total')
                ->groupBy('status')
                ->pluck('total', 'status');

            $overview = [
                'totalReports' => (int) $statusCounts->sum(),
                'pendingReports' => (int) ($statusCounts['pending'] ?? 0),
                'approvedReports' => (int) ($statusCounts['approved'] ?? 0),
                'observedReports' => (int) ($statusCounts['observed'] ?? 0),
                'rejectedReports' => (int) ($statusCounts['rejected'] ?? 0),
                'totalInstitutions' => $user->institutions()->count(),
                'totalUsers' => 0,
                'activePeriod' => $activePeriodData,
            ];
        } else {
            $statusCounts = MonthlyReport::query()
                ->selectRaw('status, count(*) as total')
                ->groupBy('status')
                ->pluck('total', 'status');

            $overview = [
                'totalReports' => (int) $statusCounts->sum(),
                'pendingReports' => (int) ($statusCounts['pending'] ?? 0),
                'approvedReports' => (int) ($statusCounts['approved'] ?? 0),
                'observedReports' => (int) ($statusCounts['observed'] ?? 0),
                'rejectedReports' => (int) ($statusCounts['rejected'] ?? 0),
                'totalInstitutions' => EducationalInstitution::where('is_active', true)->count(),
                'totalUsers' => User::where('is_active', true)->count(),
                'activePeriod' => $activePeriodData,
            ];
        }

        return Inertia::render('dashboard', [
            'reportSummaries' => $summaries,
            'overview' => $overview,
        ]);
    }
}
