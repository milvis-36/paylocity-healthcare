import { redirect } from 'next/navigation';
import { FC } from 'react';

const InitPage: FC = () => {
  redirect('/list');
};

export default InitPage;
