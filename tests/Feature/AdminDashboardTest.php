<?php

use App\Models\EducationalInstitution;
use App\Models\MonthlyReport;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('updi panel exposes each director signature status and real summary totals', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $directorWithSignature = User::factory()->create([
        'role' => 'director',
        'name' => 'Director Con Firma',
        'signature_active' => true,
        'signature_path' => 'signatures/director-1.png',
    ]);
    $directorWithoutSignature = User::factory()->create([
        'role' => 'director',
        'name' => 'Director Sin Firma',
        'signature_active' => false,
        'signature_path' => null,
    ]);
    $directorMissingPath = User::factory()->create([
        'role' => 'director',
        'name' => 'Director Sin Ruta',
        'signature_active' => true,
        'signature_path' => null,
    ]);

    $institutionA = EducationalInstitution::create([
        'name' => 'I.E. Santa Rosa',
        'modular_code' => '0281001',
    ]);
    $institutionB = EducationalInstitution::create([
        'name' => 'I.E. San Martín',
        'modular_code' => '0281002',
    ]);
    $institutionC = EducationalInstitution::create([
        'name' => 'I.E. José Olaya',
        'modular_code' => '0281003',
    ]);

    $reportA = MonthlyReport::create([
        'institution_id' => $institutionA->id,
        'user_id' => $directorWithSignature->id,
        'month' => 8,
        'year' => 2026,
        'office_number' => 'OFICIO-001-2026',
        'status' => 'approved',
        'service_state' => 'operative',
    ]);
    $reportA->forceFill(['created_at' => now()->subDays(3)])->save();

    $reportB = MonthlyReport::create([
        'institution_id' => $institutionB->id,
        'user_id' => $directorWithoutSignature->id,
        'month' => 8,
        'year' => 2026,
        'office_number' => 'OFICIO-002-2026',
        'status' => 'pending',
        'service_state' => 'operative',
    ]);
    $reportB->forceFill(['created_at' => now()->subDays(2)])->save();

    $reportC = MonthlyReport::create([
        'institution_id' => $institutionC->id,
        'user_id' => $directorMissingPath->id,
        'month' => 8,
        'year' => 2026,
        'office_number' => 'OFICIO-003-2026',
        'status' => 'observed',
        'service_state' => 'intermittent',
    ]);
    $reportC->forceFill(['created_at' => now()->subDay()])->save();

    $this->actingAs($admin)
        ->get(route('admin.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Dashboard')
            ->has('reports.data', 3)
            ->where('reports.data.0.user.signature_is_active', false)
            ->where('reports.data.1.user.signature_is_active', false)
            ->where('reports.data.2.user.signature_is_active', true)
            ->where('summary.total', 3)
            ->where('summary.pending', 1)
            ->where('summary.approved', 1)
            ->where('summary.observed', 1)
            ->where('summary.withActiveSignature', 1));
});

test('updi panel filters reports by director signature status and search query', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $activeDirector = User::factory()->create([
        'role' => 'director',
        'name' => 'María Torres',
        'signature_active' => true,
        'signature_path' => 'signatures/maria.png',
    ]);
    $inactiveDirector = User::factory()->create([
        'role' => 'director',
        'name' => 'Carlos Quispe',
        'signature_active' => false,
        'signature_path' => null,
    ]);

    $institutionA = EducationalInstitution::create([
        'name' => 'I.E. Ambo Central',
        'modular_code' => '0290001',
    ]);
    $institutionB = EducationalInstitution::create([
        'name' => 'I.E. Huácar Norte',
        'modular_code' => '0290002',
    ]);

    MonthlyReport::create([
        'institution_id' => $institutionA->id,
        'user_id' => $activeDirector->id,
        'month' => 9,
        'year' => 2026,
        'office_number' => 'OFICIO-101-2026',
        'status' => 'pending',
        'service_state' => 'operative',
    ]);
    MonthlyReport::create([
        'institution_id' => $institutionB->id,
        'user_id' => $inactiveDirector->id,
        'month' => 9,
        'year' => 2026,
        'office_number' => 'OFICIO-202-2026',
        'status' => 'pending',
        'service_state' => 'operative',
    ]);

    $this->actingAs($admin)
        ->get(route('admin.index', ['signature' => 'active']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('reports.data', 1)
            ->where('reports.data.0.office_number', 'OFICIO-101-2026')
            ->where('reports.data.0.user.signature_is_active', true));

    $this->actingAs($admin)
        ->get(route('admin.index', ['signature' => 'inactive']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('reports.data', 1)
            ->where('reports.data.0.office_number', 'OFICIO-202-2026')
            ->where('reports.data.0.user.signature_is_active', false));

    $this->actingAs($admin)
        ->get(route('admin.index', ['search' => 'Huácar']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('reports.data', 1)
            ->where('reports.data.0.office_number', 'OFICIO-202-2026'));
});
