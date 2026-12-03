<?php

use App\Models\ReportPeriod;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    if (DB::getDriverName() === 'sqlite') {
        DB::statement('PRAGMA ignore_check_constraints = ON');
    }
});

afterEach(function () {
    if (DB::getDriverName() === 'sqlite') {
        DB::statement('PRAGMA ignore_check_constraints = OFF');
    }
});

test('only the super administrator may manage periods', function () {
    $this->actingAs(User::factory()->create(['role' => 'director']))
        ->get(route('admin.report-periods.index'))->assertForbidden();
});

test('the period list receives the server date', function () {
    $this->travelTo(now()->setDate(2026, 12, 2)->startOfDay());
    $this->actingAs(User::factory()->create(['role' => 'super_admin']))
        ->get(route('admin.report-periods.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Admin/ReportPeriods/Index')->where('today', '2026-12-02'));
});

test('updating dates without an activation field preserves the inactive state', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);
    $period = ReportPeriod::create(['month' => 10, 'year' => 2026, 'start_date' => '2026-10-01', 'end_date' => '2026-10-15', 'is_active' => false]);

    $this->actingAs($admin)->put(route('admin.report-periods.update', $period), [
        'start_date' => '2026-10-02',
        'end_date' => '2026-10-20',
    ])->assertRedirect(route('admin.report-periods.index'))->assertSessionHasNoErrors();

    expect($period->fresh()->is_active)->toBeFalse();
});

test('rejects an end date before the start date', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);
    $this->actingAs($admin)->post(route('admin.report-periods.store'), [
        'month' => 10,
        'year' => 2026,
        'start_date' => '2026-10-20',
        'end_date' => '2026-10-01',
        'is_active' => true,
    ])->assertSessionHasErrors(['start_date', 'end_date']);
    $this->assertDatabaseCount('report_periods', 0);
});
