$src = 'C:\Users\seans\.cursor\projects\c-Users-seans-Desktop-testing-test-3\assets'
$dst = 'c:\Users\seans\Desktop\testing\test 3\docs\references'
New-Item -ItemType Directory -Force -Path $dst | Out-Null

$map = [ordered]@{
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-2de65c83-a916-4afa-8580-dc108bbbb431.png' = 'ge008-assignment-requirements.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-470a87fb-4651-4755-8dd4-fec9996458b5.png' = 'feedback-nav-active-state-issue.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-705775c4-f291-4640-997c-e16d9399e63d.png' = 'feedback-contact-email-overflow.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-2c642447-14bd-4a17-86c4-b525f6fe2845.png' = 'peer-feedback-move-green-to-what-we-do.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-95b115ef-7524-4834-b4a3-17904af620a2.png' = 'peer-feedback-layout-references.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-194a0cba-2ab3-42a3-ba55-9b7a8fd1535b.png' = 'iteration-what-we-do-solid-white-cards.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-07f9ac59-0da3-467e-912b-951260558a56.png' = 'iteration-homepage-before-card-softening.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-33784579-9e87-4d62-8320-0c535b6b01ce.png' = 'owner-feedback-portfolio-screenshot.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-f9a4d2c6-dd79-4051-a7c0-9a8f5d9154bc.png' = 'design-reference-bonsai-split-layout-01.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-d42c0297-97fc-42fd-bbe7-53e48b9be434.png' = 'design-reference-bonsai-split-layout-02.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-5128a5f6-78c7-45be-a41f-3035b8902a85.png' = 'design-reference-bonsai-split-layout-03.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_IMG_4683-07dccc61-052c-4c59-9e1e-41304b1248ec.png' = 'koi-booklet-cover.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_IMG_4684-12eb1b3a-59d6-49ee-813d-5b85bcb8b1a6.png' = 'koi-booklet-page-02.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_IMG_4685-239e5743-b524-420a-bc19-6e5faa8ec371.png' = 'koi-booklet-page-03.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_IMG_4686-85fa0101-45f0-44a9-bc85-525c30e22b3a.png' = 'koi-booklet-page-04-kohaku.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_IMG_4687-0a1f548b-0239-4d8d-9ea5-b61163c130f1.png' = 'koi-booklet-page-05-taisho-sanshoku.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_IMG_4688-c0bffad1-81a0-4210-bd7b-3222c8362989.png' = 'koi-booklet-page-06-showa.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_IMG_4689-230535f4-14a0-4efe-aa48-4eaf28691ebd.png' = 'koi-booklet-page-07-tancho.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_IMG_4690-99e10e35-a0a5-4272-a82c-1ba894be497e.png' = 'koi-booklet-page-08-hikari-muji.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_IMG_4691-337c721c-d756-46bd-80e0-9eda8a5e8302.png' = 'koi-booklet-page-09-bekko.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-0e41dd90-ba7d-4422-a9ea-498de4a935ce.png' = 'design-reference-typography-01.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-3ad0d0dc-8103-48c9-9761-7e1549a4c23c.png' = 'design-reference-typography-02.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-47777338-f1d6-4c01-9d01-bb1e08eb8b71.png' = 'design-reference-landscape-site-01.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-675ec30f-b11d-4847-a9be-bd82200543a0.png' = 'design-reference-landscape-site-02.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-77c72647-543b-48b1-bbb9-f53015033d55.png' = 'design-reference-landscape-site-03.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-8cc408a6-ea80-4fb2-95b2-8b22c06b7999.png' = 'design-reference-landscape-site-04.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-ae9e970b-04c7-4e8d-bb2e-125e11f80b90.png' = 'design-reference-landscape-site-05.png'
    'c__Users_seans_AppData_Roaming_Cursor_User_workspaceStorage_57f056c597709cc018d11c027822ff14_images_image-c7e90182-2f2d-4480-87d9-7a434b4a7d5a.png' = 'design-reference-landscape-site-06.png'
}

foreach ($key in $map.Keys) {
    $from = Join-Path $src $key
    if (Test-Path -LiteralPath $from) {
        Copy-Item -LiteralPath $from -Destination (Join-Path $dst $map[$key]) -Force
        Write-Output "Copied $($map[$key])"
    } else {
        Write-Warning "Missing source: $key"
    }
}

Write-Output "--- Done. Files in references folder: ---"
Get-ChildItem $dst -File | Select-Object -ExpandProperty Name
