import BlogPostView, { postMetadata, postParams } from "@/views/blog-post";

export const dynamicParams = false;

export function generateStaticParams() {
  return postParams();
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BlogPostView locale="id" slug={slug} />;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return postMetadata("id", slug);
}
