<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests must sign in to view tutorials', function () {
    $this->get(route('tutorials.index'))->assertRedirect(route('login'));
});

test('active users can access tutorials', function () {
    $this->actingAs(User::factory()->create())->get(route('tutorials.index'))
        ->assertOk()->assertInertia(fn (Assert $page) => $page->component('Tutorials/Index'));
});
