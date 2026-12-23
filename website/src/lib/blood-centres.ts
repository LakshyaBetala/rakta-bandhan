/**
 * Blood centres in Chennai district as e-RaktKosh, the health ministry's service,
 * listed them on CHECKED. A number is left out when the government's own entry is
 * incomplete. To refresh: open e-RaktKosh, compare, then change CHECKED.
 */
export const CHECKED = new Date('2026-12-24');

export type Kind = 'government' | 'charitable' | 'private';
export interface Centre {
  name: string;
  area: string;
  kind: Kind;
  phones: string[];
}

export const CENTRES: Centre[] = [
  { name: 'Rajiv Gandhi Government General Hospital', area: 'Park Town', kind: 'government', phones: ['9962272836'] },
  { name: 'Government Stanley Medical College Hospital', area: 'Old Jail Road, Washermanpet', kind: 'government', phones: ['9751428906'] },
  { name: 'Government Kilpauk Medical College Hospital', area: 'Poonamallee High Road, Kilpauk', kind: 'government', phones: ['9444213143'] },
  { name: 'Government Royapettah Hospital', area: 'Westcott Road, Royapettah', kind: 'government', phones: ['04428482611'] },
  { name: 'Tamil Nadu Government Multi Super Speciality Hospital', area: 'Omandurar Estate, A block', kind: 'government', phones: ['9094912254'] },
  { name: 'Government Omandurar Medical College Hospital', area: 'Omandurar Estate, B block', kind: 'government', phones: [] },
  { name: 'Kalaignar Centenary Super Speciality Hospital', area: 'Guindy', kind: 'government', phones: ['8144899740'] },
  { name: 'Tamil Nadu Dr. M.G.R. Medical University', area: 'Anna Salai, Guindy', kind: 'government', phones: ['9444759374'] },
  { name: 'Institute of Child Health and Hospital for Children', area: 'Halls Road, Egmore', kind: 'government', phones: ['9487705212'] },
  { name: 'Institute of Obstetrics and Gynaecology', area: 'Egmore', kind: 'government', phones: ['9003017065'] },
  { name: 'Government Kasturba Gandhi Hospital for Women and Children', area: 'Triplicane', kind: 'government', phones: [] },
  { name: 'Government RSRM Hospital', area: 'Royapuram', kind: 'government', phones: ['8220339661'] },
  { name: 'Government Peripheral Hospital', area: 'Anna Nagar', kind: 'government', phones: ['9445142097'] },
  { name: 'ESIC Medical College Hospital', area: 'K.K. Nagar', kind: 'government', phones: ['04424859607'] },
  { name: 'ESI Hospital', area: 'Medavakkam Tank Road, Ayanavaram', kind: 'government', phones: ['04426449784'] },
  { name: 'Southern Railway Headquarters Hospital', area: 'Ayanavaram', kind: 'government', phones: ['9445050220'] },
  { name: 'Indian Red Cross Society', area: 'Red Cross Road, Egmore', kind: 'charitable', phones: [] },
  { name: 'Rotary Central TTK VHS Blood Bank', area: 'Taramani', kind: 'charitable', phones: ['04422542829', '04422541692', '8939642023'] },
  { name: 'Lions Club of Madras Egmore', area: 'Ambattur Industrial Estate', kind: 'charitable', phones: ['9941917505'] },
  { name: 'Cancer Institute (WIA)', area: 'Sardar Patel Road', kind: 'charitable', phones: ['9444573309'] },
  { name: 'Madras Medical Mission', area: 'Mogappair', kind: 'charitable', phones: ['9894354279'] },
  { name: 'Indian Voluntary Blood Bank', area: 'Royapuram', kind: 'charitable', phones: ['9655962596'] },
  { name: 'Sanjeevan Voluntary Blood Centre', area: 'Velachery', kind: 'charitable', phones: ['9176633665'] },
  { name: 'Annai Theresa Blood Bank', area: 'Madipakkam', kind: 'charitable', phones: ['9382234490'] },
  { name: 'Chennai Blood Centre', area: 'Anna Nagar', kind: 'charitable', phones: ['8248573801'] },
  { name: 'Chennai Blood Centre, Mercy Educational and Charitable Trust', area: '', kind: 'charitable', phones: ['8248572297'] },
  { name: 'Kumaran Blood Centre', area: 'Poonamallee High Road, Kilpauk', kind: 'charitable', phones: ['8883246777'] },
  { name: 'Landsteiner Lakshmi Memorial Research Foundation', area: 'Aminjikarai', kind: 'charitable', phones: ['8098391464'] },
  { name: 'National Voluntary Blood Centre', area: 'Kolathur', kind: 'charitable', phones: ['9940156040'] },
  { name: 'Sir Ivan Stedeford Hospital', area: '', kind: 'charitable', phones: ['9442435956'] },
  { name: 'Sree Venkateswara Blood Bank', area: 'T.H. Road', kind: 'charitable', phones: ['9841067775'] },
  { name: 'Jamuna Blood Centre', area: '', kind: 'charitable', phones: ['7305986393'] },
  { name: 'Apollo Hospitals', area: 'Greams Road', kind: 'private', phones: ['04428296525'] },
  { name: 'Apollo Speciality Hospital', area: 'Anna Salai, Nandanam', kind: 'private', phones: ['7824810478'] },
  { name: 'Apollo Proton Cancer Centre', area: '', kind: 'private', phones: ['7305097914'] },
  { name: 'Billroth Hospitals', area: 'Shenoy Nagar', kind: 'private', phones: ['9884947090'] },
  { name: 'Dr. Kamakshi Memorial Hospital', area: 'Pallikaranai', kind: 'private', phones: ['7824821208'] },
  { name: 'Dr. Rela Institute', area: 'Chromepet', kind: 'private', phones: ['9384053855'] },
  { name: 'Dhanvandri Blood Centre', area: 'T. Nagar', kind: 'private', phones: ['9445250394'] },
  { name: 'Gleneagles Health City', area: 'Perumbakkam', kind: 'private', phones: ['04444777199'] },
  { name: 'Frontier Lifeline (International Centre for Cardio Thoracic and Vascular Diseases)', area: 'Mogappair', kind: 'private', phones: ['9790840976'] },
  { name: 'Iswarya Hospital', area: 'OMR, Kottivakkam', kind: 'private', phones: ['04420252025'] },
  { name: 'Kannappa Blood Centre', area: '', kind: 'private', phones: [] },
  { name: 'Kauvery Hospital', area: 'Arcot Road, Vadapalani', kind: 'private', phones: ['7845816020'] },
  { name: 'Kauvery Regional Blood Centre', area: 'Mylapore', kind: 'private', phones: [] },
  { name: 'Medway Hospitals', area: '', kind: 'private', phones: ['8072087436'] },
  { name: 'MGM Healthcare', area: 'Nelson Manickam Road, Aminjikarai', kind: 'private', phones: ['9790799599'] },
  { name: 'MGM Healthcare Adyar', area: 'Gandhi Nagar, Adyar', kind: 'private', phones: ['9092826140'] },
  { name: 'MIOT Hospital', area: 'Manapakkam', kind: 'private', phones: ['8760593382'] },
  { name: 'Right Trust Blood Centre', area: 'Kilpauk', kind: 'private', phones: ['8072107836'] },
  { name: 'Saveetha Medical College Hospital', area: '', kind: 'private', phones: ['9444203998'] },
  { name: 'SIMS Hospital', area: 'Jawaharlal Nehru Salai', kind: 'private', phones: [] },
  { name: 'Vijaya Hospital', area: 'N.S.K. Salai, Vadapalani', kind: 'private', phones: ['04466646618'] },
  { name: 'VS Blood Centre', area: 'Chetpet', kind: 'private', phones: ['9176204440'] },
];
