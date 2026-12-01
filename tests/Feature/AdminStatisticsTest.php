<?php

use App\Exports\AdminStatisticsExport;
use App\Models\EducationalInstitution;
use App\Models\MonthlyReport;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    if (DB::getDriverName() === 'sqlite') {
        DB::statement('PRAGMA ignore_check_constraints = ON');
    }
});

it('uses report periods and counts every active institution with reports', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);
    $director = User::factory()->create(['role' => 'director']);
    for ($i = 1; $i <= 12; $i++) {
        $institution = EducationalInstitution::create(['name' => "Institución {$i}", 'is_active' => true]);
        MonthlyReport::create(['institution_id' => $institution->id, 'user_id' => $director->id, 'month' => 1, 'year' => 2025, 'status' => 'pending', 'service_state' => 'operative', 'created_at' => '2025-02-04 12:00:00']);
    }
    EducationalInstitution::create(['name' => 'Sin reporte', 'is_active' => true]);
    $inactive = EducationalInstitution::create(['name' => 'Inactiva', 'is_active' => false]);
    MonthlyReport::create(['institution_id' => $inactive->id, 'user_id' => $director->id, 'month' => 1, 'year' => 2025, 'status' => 'approved', 'service_state' => 'operative']);

    $this->actingAs($admin)->get(route('admin.statistics', ['month' => 1, 'year' => 2025]))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('stats.statusSummary.total_reports', 13)
        ->where('stats.statusSummary.institutions_with_reports', 12)
        ->has('stats.topInstitutions', 10)
        ->has('stats.institutionsWithoutReport', 1)
        ->has('stats.reportsByMonth', 1)
        ->where('stats.reportsByMonth.0.month', 'Enero 2025')
        ->where('stats.reportsByMonth.0.total', 13));

    $rows = (new AdminStatisticsExport(1, 2025))->sheets()[0]->array();
    expect($rows[6][1])->toBe(12)->and($rows[7][1])->toBe(1);

    $this->actingAs($admin)->get(route('admin.statistics', ['year' => 2025]))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->has('stats.reportsByMonth', 12)
        ->where('stats.reportsByMonth.0.total', 13)
        ->where('stats.reportsByMonth.1.total', 0));
});

it('validates statistics filters on the page and export', function (string $route) {
    $admin = User::factory()->create(['role' => 'super_admin']);
    $this->actingAs($admin)->get(route($route, ['month' => 13, 'year' => 2025]))->assertSessionHasErrors('month');
})->with(['admin.statistics', 'admin.statistics.export']);

it('restricts statistics and export to the super administrator', function (string $route) {
    $user = User::factory()->create(['role' => 'director']);
    $this->actingAs($user)->get(route($route))->assertRedirect(route('dashboard'));
})->with(['admin.statistics', 'admin.statistics.export']);
