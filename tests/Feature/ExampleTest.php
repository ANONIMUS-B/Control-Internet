<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('returns a successful response', function () {
    $response = $this->get(route('home'));

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('welcome')
        ->where('auth.user', null));
});

test('authenticated users can view the home page', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get(route('home'))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('welcome')
        ->where('auth.user.id', $user->id));
});
