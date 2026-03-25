import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Mock data — Paybook integration pending
const DELEGATIONS = [
  { id_empresa: 159, cuit: 28344785294, pv: 9214, servicio_delegado: true,  pv_afip: false, delegacion_aceptada: true,  relacion_generada: false, credenciales: false },
  { id_empresa: 65,  cuit: 23459351179, pv: 5212, servicio_delegado: false, pv_afip: false, delegacion_aceptada: true,  relacion_generada: true,  credenciales: false },
  { id_empresa: 246, cuit: 69548202457, pv: 4203, servicio_delegado: true,  pv_afip: true,  delegacion_aceptada: false, relacion_generada: true,  credenciales: true  },
];

@Controller('consultations')
@UseGuards(AuthGuard('jwt'))
export class ConsultationsController {
  @Get('delegation')
  list(@Query('search') search = '', @Query('page') page = '1') {
    const filtered = search
      ? DELEGATIONS.filter(
          (d) =>
            String(d.id_empresa).includes(search) ||
            String(d.cuit).includes(search),
        )
      : DELEGATIONS;

    return {
      response: {
        data: filtered,
        current_page: Number(page),
        last_page: 1,
        total: filtered.length,
        per_page: 25,
      },
    };
  }

  @Get('delegation/:id')
  show(@Param('id') id: string) {
    // Stub — real data would come from Paybook API
    return {
      electronicBillingDelegation: {
        data: [
          {
            cuit: 28344785294,
            clave_fiscal: 'Ejemplo1',
            n_de_reintentos: 3,
            fecha_hora: '03/02/2023 - 13:45 hs',
          },
        ],
      },
    };
  }
}
