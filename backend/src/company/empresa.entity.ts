import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Plan } from './plan.entity';

@Entity('empresa')
export class Empresa {
  @PrimaryColumn({ name: 'IdEmpresa' })
  idEmpresa: number;

  @Column({ name: 'Nombre', nullable: true })
  nombre: string;

  @Column({ nullable: true })
  razonSocial: string;

  @Column({ nullable: true })
  activa: number;

  @Column({ nullable: true })
  idPlan: number;

  @Column({ nullable: true })
  fechaVencimiento: string;

  @Column({ nullable: true })
  condicion_planes: number;

  @Column({ nullable: true })
  idAdministradora: number;

  @Column({ name: 'FechaAlta', nullable: true })
  fechaAlta: string;

  @Column({ nullable: true })
  tipoPago: number;

  @Column({ nullable: true })
  flag_diario: number;

  @Column({ nullable: true })
  condicion_cta_cte: number;

  @Column({ nullable: true })
  mailCompanyReporting: string;

  @Column({ nullable: true })
  marcaBlanca: number;

  @Column({ nullable: true })
  wsafip_delegation_status: number;

  @Column({ nullable: true })
  descuento: number;

  @Column({ nullable: true })
  estrategiaPricing: number;

  @ManyToOne(() => Plan, { eager: false })
  @JoinColumn({ name: 'idPlan', referencedColumnName: 'idPlan' })
  plan: Plan;
}
