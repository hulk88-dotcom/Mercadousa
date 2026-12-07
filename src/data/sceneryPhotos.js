import { mexicoPhotos } from './mexicoPhotos';
import { usaPhotos } from './usaPhotos';

export const sceneryPhotos = mexicoPhotos.flatMap((photo,index) =>
  [{...photo,country:'mx'}, usaPhotos[index]].filter(Boolean));
