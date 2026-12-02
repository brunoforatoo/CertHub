import { missingConfig } from '../firebase/config';

/** Exibida quando as variáveis do Firebase não foram configuradas. */
export default function ConfigMissingPage() {
  return (
    <div className="standalone-page">
      <div className="card narrow">
        <h1>Configuração do Firebase pendente</h1>
        <p className="muted">
          Crie o arquivo <code>.env.local</code> a partir de <code>.env.example</code> com os dados do app Web do seu
          projeto Firebase e reinicie o servidor.
        </p>
        <p>Variáveis ausentes:</p>
        <ul>
          {missingConfig.map((key) => <li key={key}><code>{key}</code></li>)}
        </ul>
      </div>
    </div>
  );
}
