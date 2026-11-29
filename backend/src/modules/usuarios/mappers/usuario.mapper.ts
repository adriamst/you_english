import { YoRespuestaDto } from '../dto/yo-respuesta.dto';
import { UsuarioModelo } from '../models/usuario.model';

export class UsuarioMapper {
  static aYoDto(modelo: UsuarioModelo): YoRespuestaDto {
    return {
      id: modelo.id,
      email: modelo.email,
      creadoEn: modelo.creadoEn,
    };
  }
}
