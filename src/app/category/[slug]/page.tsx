import { redirect } from 'next/navigation';

interface Props {
  params: {
    slug: string;
  };
  searchParams: {
    page?: string;
  };
}

export const revalidate = 60;

export default async function CategorySubPage({ params }: Props) {
  return redirect(`/${params.slug}`);
}
