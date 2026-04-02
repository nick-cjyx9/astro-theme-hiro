import type { APIRoute } from "astro";
import { ENABLE_ADMIN_CMS } from "../../consts.ts";

export const GET: APIRoute = async () => {
  if (!ENABLE_ADMIN_CMS) {
    return new Response("Not Found", { status: 404 });
  }
  const ENV = import.meta.env;
  const config = `
  backend:
    name: github
    repo: ${ENV.GITHUB_REPO}
    branch: ${ENV.REPO_BRANCH}
    site_domain: ${new URL(ENV.SITE_URL).hostname}
    base_url: ${ENV.SITE_URL}
    use_graphql: true
    auth_endpoint: /admin/auth
    commit_messages:
      create: ':memo: create {{collection}} {{slug}}'
      update: ':memo: update {{collection}} {{slug}}'
      delete: ':memo: delete {{collection}} {{slug}}'
      uploadMedia: ':memo: upload "{{path}}"'
      deleteMedia: ':memo: delete "{{path}}"'
      openAuthoring: ':pencil2: {{message}}'
  media_folder: /src/assets/images
  public_folder: ../../assets/images
  logo_url: /admin-logo.png
  collections:
    - name: blog
      label: Posts
      folder: src/content/blog
      create: true
      slug: '{{slug}}'
      editor:
        preview: true
      fields:
        - {label: Layout, name: layout, widget: hidden, default: ../../layouts/Post.astro}
        - {label: Title, name: title, widget: string}
        - {label: Published Date, name: pubDate, widget: datetime}
        - {label: Tags, name: tags, widget: list}
        - {label: Author, name: author, widget: string}
        - {label: Description, name: description, widget: string}
        - {label: Hero Image, name: heroImage, widget: image, required: false, media_folder: coverImages}
        - {label: Body, name: body, widget: markdown}
    - name: friend
      label: Friends
      folder: src/content/friend
      create: true
      identifier_field: name
      slug: '{{slug}}'
      editor:
        preview: false
      fields:
        - {label: Name, name: name, widget: string}
        - {label: Link, name: link, widget: string}
        - {label: Description, name: description, widget: string}
        - {label: Avatar, name: avatar, widget: image}
        - {label: Color, name: color, widget: color, default: '#000000', allowInput: true}
    - name: project
      label: Projects
      folder: src/content/project
      create: true
      identifier_field: name
      slug: '{{slug}}'
      editor:
        preview: false
      fields:
        - {label: Title, name: title, widget: string}
        - {label: Description, name: description, widget: string}
        - {label: Tech, name: tech, widget: list}
        - {label: Link, name: link, widget: string}
  `;
  return new Response(config, {
    status: 200,
    headers: {
      "Content-Type": "text/yaml",
    },
  });
};
