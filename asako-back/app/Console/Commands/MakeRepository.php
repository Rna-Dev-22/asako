<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Filesystem\Filesystem;

class MakeRepository extends Command
{
    protected $signature = 'make:repository {name} {model}';

    protected $description = 'Crée un nouveau repository a partir d\'un model';

    protected $files;

    public function __construct(Filesystem $files)
    {
        parent::__construct();
        $this->files = $files;
    }

    public function handle()
    {
        $repoName = $this->argument('name');
        $modelName = $this->argument('model');
        $repoPath = app_path("Repositories/{$repoName}.php");

        if ($this->files->exists($repoPath)) {
            $this->error("Le service {$repoName} existe déjà!");
            return false;
        }

        if (!$this->files->isDirectory($dir = app_path('Repository'))) {
            $this->files->makeDirectory($dir, 0755, true);
        }

        $stub = $this->getStub();
        $stub = str_replace(['{{repoName}}', '{{modelName}}'], [$repoName, $modelName], $stub);

        $this->files->put($repoPath, $stub);

        $this->info("Repository {$repoName} avec model {$modelName} créé avec succès.");
        }

        protected function getStub()
        {
        return <<<EOT
        <?php

        namespace App\Repositories;

        use App\Models\{{modelName}};

        class {{repoName}}
        {
            protected \$model;

            public function __construct({{modelName}} \$model)
            {
                \$this->model = \$model;
            }

            //
        }
        EOT;
    }
}
