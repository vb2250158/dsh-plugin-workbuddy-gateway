# Official CodeBuddy tasks in DSH

Install the reviewed Git commit with the pnpm package subdirectory `official`, then configure `codebuddy-official` in the machine's DSH Web profile. The bundle has no Web routes, gateway installation, credential import, or model-provider registration.

Set `officialCliEnabled` to `true` and `officialCliEntry` to the locally installed official CodeBuddy script's absolute path. `officialCliNode` defaults to the Host's Node executable. `officialCliModel` defaults to the current Session's selected model. Sign in normally to the domestic edition in the official CLI.

Use `/codebuddy <task>` to start or continue a read-only official task. `/codebuddy-stop` interrupts the current task. `/codebuddy-new` starts a new binding for the next task without removing the old history. The result appears in the originating DSH Session. The CLI uses its own login and workspace task context.

Keep the executable paths and account state local. If another bundle already registers `/codebuddy`, disable that bundle's CLI command bridge before selecting this one.
