/*
 * jQuery File Upload Plugin JS Example
 * https://github.com/blueimp/jQuery-File-Upload
 *
 * Copyright 2010, Sebastian Tschan
 * https://blueimp.net
 *
 * Licensed under the MIT license:
 * https://opensource.org/licenses/MIT
 */

/* global $, window */

$(function () {
    'use strict';
    let imgs_list = $('#imgs_by_album')

    $('#fileupload').fileupload({
        dataType: 'json',
        acceptFileTypes: /(\.|\/)(gif|jpe?g|png)$/i,
        done: function (e, data) {

            /*
             * Sau khi thêm ảnh thành công thì hiển thị ảnh vào danh sách
             */
            $.each(data.result.files, function (index, file) {
                imgs_list.prepend('<li data-id="'+file.id+'"><img src="'+file.thumbnailUrl+'" title="" alt="'+file.url+'"><a class="del_tag" href="#">×</a><a class="edit_tag" href="#">Alt</a><a class="video_tag" href="#"><i class="fab fa-youtube-square"></i></a></li>');
            });

            //setup effect
            $('#progress').css('opacity', 0);
            $('#progress .bar').css('width', 0);

            setThumbToAlbum();
        },
        start: function(e) {
            //setup effect
            $('#progress').css('opacity', 1);
        },
        progressall: function (e, data) {
            //setup effect
            var progress = parseInt(data.loaded / data.total * 100, 10);
            $('#progress .bars').css('width',progress + '%');
        },
    });

    /*
     * Xóa hình ảnh trong album khi click vào nút xóa góc trên bên phải ảnh
     */
    imgs_list.on('click', 'li a.del_tag', function(e) {
        e.preventDefault();

        var r = confirm("Bạn chắc chắn muốn xoá ảnh này!");
        if (r) {
            var that = $(this),
                liTag = that.parent();
            $.ajax({
                url: "picture/delete?id="+liTag.data('id'),
                method: "POST",
                dataType: 'json',
                success: function(data) {
                    if (data) liTag.remove();
                    /*
                     * Thiết lập lại ảnh mặc định của album nếu ảnh đầu tiên bị xóa
                     */
                    setThumbToAlbum();
                    updateOrder()
                }
            });
        }
    });

    /*
     * Hiển thị modal cập nhật thuộc tính alt của hình ảnh
     */
    imgs_list.on('click', 'li a.edit_tag', function(e) {
        e.preventDefault();
        var that = $(this),
            li_tag = that.parent("li"),
            holder = $('#edit_title_placeholder');

        holder.data("id", li_tag.data("id"));
        holder.val(li_tag.find("img").attr("title"));
        $('#edit_name_img').modal('show');
    });

    $('#edit_name_img button').click(function() {
        var holder = $('#edit_title_placeholder');

        imgs_list.find('li[data-id="'+holder.data("id")+'"] img').attr("title", holder.val());
        $.ajax({
            url: "picture/update-alt",
            method: "POST",
            data: JSON.stringify({pic_id: holder.data("id"), pic_alt: holder.val()}),
            contentType: "application/json"
        });
        $('#edit_name_img').modal('hide');
    });


    // $('#edit_name_img button').click(function() {
    //     var holder = $('#edit_title_placeholder');
    //
    //     imgs_list.find('li[data-id="'+holder.data("id")+'"] img').attr("title", holder.val());
    //     $.ajax({
    //         url: "picture/update-alt",
    //         method: "POST",
    //         data: JSON.stringify({pic_id: holder.data("id"), pic_alt: holder.val()}),
    //         contentType: "application/json"
    //     });
    //     $('#edit_name_img').modal('hide');
    // });


    /*
     * Hiển thị modal cập nhật thuộc tính Youtubecode của hình ảnh
     */
    imgs_list.on('click', 'li a.video_tag', function(e) {
        // e.preventDefault();
        // var that = $(this),
        //     li_tag = that.parent("li"),
        //     holder = $('#edit_title_placeholder');
        //
        // holder.data("id", li_tag.data("id"));
        // holder.val(li_tag.find("img").attr("title"));
        // $('#edit_name_img').modal('show');


        e.preventDefault();
        var that = $(this);
        $('#add-youtube-code').find('input').attr('data-id',that.parents('li').data("id"));
        console.log(that.parents('li').data("id"));
        $.ajax({
            url: "picture/returnyoutube",
            method: "POST",
            dataType: 'json',
            data:{ id:that.parents('li').data("id")},
            success: function(data) {
                console.log(data);
                $('#add-youtube-code').find('input').val(data);

            }
        });
        $('#add-youtube-code').modal('show');
    });

    $('#add-youtube-code').on('click', '#change-code', function(e) {
        var that = $(this);
        var id=$('#add-youtube-code').find('input').attr('data-id');
        var value=$('#add-youtube-code').find('input').val();
        console.log(id);
        console.log(value);
        $.ajax({
            url: "picture/saveyoutube",
            method: "POST",
            dataType: 'json',
            data:{ id:id,value:value},
            success: function(data) {
                if(data==1){
                    alert("Thêm mã Youtube thành công!");
                    $("#list_imgs li[data-id='" + id + "']").attr('data-content',value);
                    console.log("[data-id='" + id + "']");
                    $("#add-youtube-code .close-modal").trigger("click");

                }
                else{
                    alert("Có lỗi xảy ra. Vui lòng thử lại!");
                }

            }
        });

        // $('#add-youtube-code').modal('show');
    });


    /*
     * Sắp xếp ảnh và gọi hàm setThumbToAlbum() thiết lập lại ảnh mặc định
     */
    imgs_list.sortable({
        nested: false,
        onDrop: function ($item, container, _super) {
            setThumbToAlbum();
            updateOrder()
            _super($item, container);
        }
    });

    /*
     * Thiết lập ảnh mặc định cho album_id
     * Lấy ảnh đầu tiên trong danh sách làm ảnh mặc định
     */
    function setThumbToAlbum() {
        var first_img = imgs_list.find('li:first-child img');
        $('.thumb_album input').val(first_img.attr("alt"));
        $('.thumb_album a img').attr("src", first_img.attr("src"));
    }

    /*
     * Cập nhật lại thứ tự các hình ảnh
     */
    function updateOrder() {
        var arr_value = [];
        imgs_list.find('li').each(function(index) {
            arr_value.push({ele_id: $(this).data("id"), ele_ord: index});
        });
        if (arr_value.length > 0) {
            $.ajax({
                url: "picture/change-order",
                method: "POST",
                data: JSON.stringify(arr_value),
                contentType: "application/json",
            });
        }
    }

});
