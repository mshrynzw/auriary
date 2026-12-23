import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function PrivateUserNotice({ displayName }: { displayName: string }) {
  return (
    <div className="aurialy">
      <div className="container mx-auto py-8 px-4">
        <Card>
          <CardHeader>
            <CardTitle>このユーザーは非公開です</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              {displayName} さんの記録は、現在閲覧できない設定になっています。
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
