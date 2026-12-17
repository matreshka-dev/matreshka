// Именованный импорт: в бандл попадает только строка версии, а не весь package.json.
import { version } from '../../package.json';

export { version };

export { protocolVersion as clientBffProtocolVersion } from '@matreshka/client-bff-protocol/protocol-version';
