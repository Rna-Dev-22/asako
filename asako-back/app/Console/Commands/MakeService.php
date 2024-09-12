<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Filesystem\Filesystem;

class MakeService extends Command
{
    protected $signature = 'make:service {name} {repo}';

    protected $description = 'Crée un nouveau service avec un repository';

    protected $files;

    public function __construct(Filesystem $files)
    {
        parent::__construct();
        $this->files = $files;
    }

    public function handle()
    {
        $serviceName = $this->argument('name');
        $repositoryName = $this->argument('repo');
        $servicePath = app_path("Services/{$serviceName}.php");

        if ($this->files->exists($servicePath)) {
            $this->error("Le service {$serviceName} existe déjà!");
            return false;
        }

        if (!$this->files->isDirectory($dir = app_path('Services'))) {
            $this->files->makeDirectory($dir, 0755, true);
        }

        $stub = $this->getStub();
        $stub = str_replace(['{{serviceName}}', '{{repositoryName}}'], [$serviceName, $repositoryName], $stub);

        $this->files->put($servicePath, $stub);

        $this->info("Service {$serviceName} avec repository {$repositoryName} créé avec succès.");
        }

        protected function getStub()
        {
        return <<<EOT
        <?php

        namespace App\Services;

        use App\Repositories\{{repositoryName}};

        class {{serviceName}}
        {
            protected \${{repositoryName}};

            public function __construct({{repositoryName}} \${{repositoryName}})
            {
                \$this->{{repositoryName}} = \${{repositoryName}};
            }

        }
        EOT;
    }
}
