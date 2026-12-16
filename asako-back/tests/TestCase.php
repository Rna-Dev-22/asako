<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    use CreatesApplication;

    protected function setUp(): void
    {
        parent::setUp();

        // Garde-fou : en local, les tests ne doivent jamais toucher la base de dev.
        // Dans le CI (variable CI définie par GitHub Actions), la base est jetable.
        $database = config('database.connections.'.config('database.default').'.database');
        if (! env('CI') && $database !== 'asako_test') {
            $this->fail("Tests lancés sur la base « {$database} » : ils doivent tourner sur asako_test (voir make test).");
        }
    }
}
