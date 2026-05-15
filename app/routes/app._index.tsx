import type { LoaderFunctionArgs } from "@remix-run/node";
import {
  Page,
  Layout,
  Text,
  Card,
  BlockStack,
  List,
  Link,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

export default function Index() {
  return (
    <Page>
      <TitleBar title="WebGI Viewer" />
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">
                Shopify app is connected
              </Text>
              <Text as="p" variant="bodyMd">
                This app installs a theme app extension that adds your WebGI 3D
                product viewer to Shopify product pages.
              </Text>
              <List>
                <List.Item>Run `shopify app dev` while developing.</List.Item>
                <List.Item>
                  In Shopify theme customizer, add the app block
                  `WebGI product viewer` to a product template.
                </List.Item>
                <List.Item>
                  Upload your patched `.glb` file to the product Media section.
                </List.Item>
              </List>
            </BlockStack>
          </Card>
        </Layout.Section>
        <Layout.Section variant="oneThird">
          <Card>
            <BlockStack gap="300">
              <Text as="h2" variant="headingMd">
                Extension
              </Text>
              <Text as="p" variant="bodyMd">
                Theme app extension block:
              </Text>
              <Link url="https://shopify.dev/docs/apps/online-store/theme-app-extensions" target="_blank" removeUnderline>
                Shopify theme app extensions docs
              </Link>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
